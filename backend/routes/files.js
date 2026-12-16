const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const crypto = require('crypto');
const { Readable } = require('stream');
const DocumentLock = require('../models/DocumentLock');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

function getGridFSBucket() {
  if (!mongoose.connection || !mongoose.connection.db) {
    throw new Error('MongoDB connection not ready');
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'pulse_files',
  });
}

function hashSecret(raw) {
  return crypto
    .createHash('sha256')
    .update(String(raw || '').trim().toLowerCase())
    .digest('hex');
}

function resolveOwnerKey(req) {
  if (req.user && (req.user._id || req.user.id || req.user.email)) {
    return String(req.user._id || req.user.id || req.user.email);
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length === 3) {
      try {
        const payload = JSON.parse(
          Buffer.from(parts[1], 'base64').toString('utf8')
        );
        const id = payload.id || payload._id || payload.userId || payload.email;
        if (id) return String(id);
      } catch {
        // Ignore malformed token payload
      }
    }
  }
  return 'default_pulse_user';
}

// =========================================================
// A. DOCUMENT VAULT LOCK ROUTES (PIN / PATTERN + QUESTIONS)
// =========================================================

// 1. Get Lock Status & Security Questions (without exposing secret)
router.get('/lock', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    const lockDoc = await DocumentLock.findOne({ ownerKey }).lean();

    if (!lockDoc) {
      return res.json({ hasLock: false });
    }

    return res.json({
      hasLock: true,
      lockType: lockDoc.lockType,
      questions: (lockDoc.securityQuestions || []).map((q) => q.question),
    });
  } catch (err) {
    console.error('Get lock status error:', err);
    return res.status(500).json({ message: 'Failed to load lock status' });
  }
});

// 2. Set or Reset PIN / Pattern + Security Questions
router.post('/lock/setup', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    const { lockType, secret, securityQuestions } = req.body || {};

    if (lockType !== 'PIN' && lockType !== 'PATTERN') {
      return res.status(400).json({ message: 'Choose PIN or PATTERN' });
    }

    const cleanSecret = String(secret || '').trim();
    if (lockType === 'PIN' && !/^\d{4,6}$/.test(cleanSecret)) {
      return res.status(400).json({ message: 'PIN must be 4 to 6 digits' });
    }
    if (lockType === 'PATTERN' && cleanSecret.split('-').length < 4) {
      return res.status(400).json({ message: 'Connect at least 4 dots in Pattern' });
    }

    if (!Array.isArray(securityQuestions) || securityQuestions.length < 2) {
      return res.status(400).json({ message: 'Answer at least 2 security questions' });
    }

    const formattedQuestions = securityQuestions
      .filter((item) => item && item.question && String(item.answer || '').trim())
      .map((item) => ({
        question: String(item.question).trim(),
        answerHash: hashSecret(item.answer),
      }));

    if (formattedQuestions.length < 2) {
      return res.status(400).json({ message: 'Please fill all security question answers' });
    }

    const saved = await DocumentLock.findOneAndUpdate(
      { ownerKey },
      {
        ownerKey,
        lockType,
        secretHash: hashSecret(cleanSecret),
        securityQuestions: formattedQuestions,
      },
      { upsert: true, new: true }
    );

    return res.json({
      hasLock: true,
      lockType: saved.lockType,
      questions: saved.securityQuestions.map((q) => q.question),
    });
  } catch (err) {
    console.error('Setup lock error:', err);
    return res.status(500).json({ message: 'Failed to save document lock' });
  }
});

// 3. Verify PIN / Pattern before View, Download, or Delete
router.post('/lock/verify', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    const { secret } = req.body || {};

    const lockDoc = await DocumentLock.findOne({ ownerKey }).lean();
    if (!lockDoc) {
      return res.json({ verified: true, hasLock: false });
    }

    const isMatch = hashSecret(secret) === lockDoc.secretHash;
    if (!isMatch) {
      return res.status(401).json({
        verified: false,
        message:
          lockDoc.lockType === 'PIN'
            ? 'Wrong PIN! Please try again.'
            : 'Wrong Pattern! Please try again.',
      });
    }

    return res.json({ verified: true });
  } catch (err) {
    console.error('Verify lock error:', err);
    return res.status(500).json({ message: 'Verification failed' });
  }
});

// 4. Forgot Password -> Verify Security Questions & Clear Lock to Reset
router.post('/lock/forgot-reset', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    const { answers } = req.body || {};

    const lockDoc = await DocumentLock.findOne({ ownerKey });
    if (!lockDoc) {
      return res.json({ reset: true });
    }

    if (!Array.isArray(answers) || answers.length < lockDoc.securityQuestions.length) {
      return res.status(400).json({ message: 'Please answer all security questions' });
    }

    const allMatched = lockDoc.securityQuestions.every((sq, idx) => {
      const userAns = answers[idx];
      return hashSecret(userAns) === sq.answerHash;
    });

    if (!allMatched) {
      return res.status(401).json({
        reset: false,
        message: 'Security answers do not match! Please check and try again.',
      });
    }

    await DocumentLock.deleteOne({ ownerKey });
    return res.json({ reset: true });
  } catch (err) {
    console.error('Forgot reset error:', err);
    return res.status(500).json({ message: 'Failed to reset lock' });
  }
});

// =========================================================
// B. CLOUD FILE UPLOAD, STREAM & DOWNLOAD ROUTES (GRIDFS)
// =========================================================

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file selected' });
    }

    const bucket = getGridFSBucket();
    const originalName = req.file.originalname || 'uploaded-file';
    const mimeType = req.file.mimetype || 'application/octet-stream';
    const fileSize = req.file.size || 0;

    const readableStream = Readable.from(req.file.buffer);
    const uploadStream = bucket.openUploadStream(originalName, {
      contentType: mimeType,
      metadata: {
        originalName,
        mimeType,
        fileSize,
        uploadedAt: new Date(),
      },
    });

    readableStream.pipe(uploadStream);

    uploadStream.on('error', (err) => {
      console.error('GridFS upload error:', err);
      return res.status(500).json({ message: 'Cloud upload failed' });
    });

    uploadStream.on('finish', () => {
      const fileId = uploadStream.id.toString();
      return res.status(201).json({
        fileId,
        fileUrl: `/api/files/${fileId}`,
        fileName: originalName,
        mimeType,
        fileSize,
      });
    });
  } catch (err) {
    console.error('File upload error:', err);
    return res.status(500).json({ message: err.message || 'Server upload error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid file ID' });
    }

    const objectId = new mongoose.Types.ObjectId(id);
    const bucket = getGridFSBucket();

    const files = await bucket.find({ _id: objectId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ message: 'File not found in cloud' });
    }

    const fileDoc = files[0];
    const fileSize = fileDoc.length;
    const contentType =
      fileDoc.contentType || fileDoc.metadata?.mimeType || 'application/octet-stream';
    const fileName = fileDoc.filename || fileDoc.metadata?.originalName || 'document';
    const safeEncodedName = encodeURIComponent(fileName);
    const isDownload = req.query.download === '1';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${safeEncodedName}`
    );

    const range = req.headers.range;
    if (range && !isDownload) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (Number.isNaN(start) || start >= fileSize || end >= fileSize) {
        res.setHeader('Content-Range', `bytes */${fileSize}`);
        return res.status(416).end();
      }

      const chunkSize = end - start + 1;
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
      res.setHeader('Content-Length', chunkSize);

      const downloadStream = bucket.openDownloadStream(objectId, {
        start,
        end: end + 1,
      });
      downloadStream.on('error', () => res.end());
      return downloadStream.pipe(res);
    }

    res.setHeader('Content-Length', fileSize);
    const downloadStream = bucket.openDownloadStream(objectId);
    downloadStream.on('error', () => res.end());
    return downloadStream.pipe(res);
  } catch (err) {
    console.error('File fetch error:', err);
    return res.status(500).json({ message: 'Failed to retrieve file' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid file ID' });
    }
    const bucket = getGridFSBucket();
    await bucket.delete(new mongoose.Types.ObjectId(id));
    return res.json({ message: 'Cloud file deleted' });
  } catch (err) {
    return res.status(200).json({ message: 'File already removed' });
  }
});

module.exports = router;