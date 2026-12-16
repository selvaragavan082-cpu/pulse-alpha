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

// Resolve strictly per-email / per-user account (never share a global fallback)
function resolveOwnerKey(req) {
  if (req.user) {
    const uKey = req.user.email || req.user._id || req.user.id;
    if (uKey) return String(uKey).trim().toLowerCase();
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
        const tokenKey =
          payload.email || payload.id || payload._id || payload.sub || payload.userId;
        if (tokenKey) return String(tokenKey).trim().toLowerCase();
      } catch {
        // Ignore malformed token payload
      }
    }
  }

  const explicitKey =
    req.headers['x-user-key'] ||
    (req.body && req.body.ownerKey) ||
    (req.query && req.query.ownerKey);

  if (explicitKey && String(explicitKey).trim()) {
    return String(explicitKey).trim().toLowerCase();
  }

  return null;
}

// =========================================================
// A. AUTO DOCUMENT TITLE & EXPIRY DATE SCANNER (OCR + AI)
// =========================================================

router.post('/scan-ocr', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided for scan' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const mimeType = req.file.mimetype || '';
    const isSupported =
      mimeType.startsWith('image/') || mimeType === 'application/pdf';

    if (!apiKey || !isSupported || req.file.size > 12 * 1024 * 1024) {
      return res.json({ title: '', expiryDate: '', notes: '' });
    }

    const base64Data = req.file.buffer.toString('base64');
    const models = ['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash-lite'];

    const prompt = `Inspect this document or ID card image/PDF and extract:
1. "title": Clear document name/type (e.g., "Driving License", "Passport", "PAN Card", "Aadhaar Card", "Vehicle Insurance", "College ID Card", "Electricity Bill", "Certificate", etc.).
2. "expiryDate": Expiry date or valid-until/due date in strict "YYYY-MM-DD" format. If no expiry date exists on the document, return "".
3. "notes": Very short key detail if visible (like Document/Policy/ID number), else "".

Return ONLY valid JSON:
{"title": "", "expiryDate": "", "notes": ""}`;

    for (const model of models) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType,
                      data: base64Data,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 512,
              responseMimeType: 'application/json',
            },
          }),
        });

        if (!response.ok) continue;
        const data = await response.json();
        const rawText =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || '')
            .join('')
            .trim() || '';

        if (!rawText) continue;
        const cleaned = rawText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();
        const parsed = JSON.parse(cleaned);
        const validDate = /^\d{4}-\d{2}-\d{2}$/.test(String(parsed.expiryDate || '').trim())
          ? String(parsed.expiryDate).trim()
          : '';

        return res.json({
          title: String(parsed.title || '').trim(),
          expiryDate: validDate,
          notes: String(parsed.notes || '').trim(),
        });
      } catch {
        // Try next model
      }
    }

    return res.json({ title: '', expiryDate: '', notes: '' });
  } catch (err) {
    console.error('OCR scan error:', err.message);
    return res.json({ title: '', expiryDate: '', notes: '' });
  }
});

// =========================================================
// B. PER-EMAIL DOCUMENT VAULT LOCK ROUTES (PIN / PATTERN)
// =========================================================

// 1. Get Lock Status for THIS specific email ID
router.get('/lock', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      return res.json({ hasLock: false });
    }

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

// 2. Set or Reset PIN / Pattern + Security Questions for THIS email ID
router.post('/lock/setup', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      return res.status(400).json({ message: 'User account not detected. Please login again.' });
    }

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

// 3. Verify PIN / Pattern for THIS email ID
router.post('/lock/verify', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      return res.json({ verified: false, hasLock: false, message: 'User account not identified' });
    }

    const { secret } = req.body || {};
    const lockDoc = await DocumentLock.findOne({ ownerKey }).lean();

    if (!lockDoc) {
      return res.json({ verified: false, hasLock: false });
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

// 4. Forgot Password -> Verify Security Questions & Reset ONLY THIS email ID's Lock
router.post('/lock/forgot-reset', async (req, res) => {
  try {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      return res.status(400).json({ message: 'User account not identified' });
    }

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
// C. CLOUD FILE UPLOAD, STREAM & DOWNLOAD ROUTES (GRIDFS)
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