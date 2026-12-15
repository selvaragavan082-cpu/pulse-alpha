const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const { Readable } = require('stream');

const router = express.Router();

// Memory storage (up to 50MB per photo/video/document)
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

// 1. Upload Photo / Video / Document to MongoDB Cloud (GridFS)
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

// 2. View (Inline / Video Stream) OR Download (?download=1)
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

    // Support Video Seeking / Partial Content Streaming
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

// 3. Delete File from Cloud when Document is Deleted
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