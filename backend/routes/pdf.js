const express = require('express');
const multer = require('multer');
const { parsePdf } = require('../services/pdfParser');
const db = require('../services/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Multer memory storage configuration (keeps server filesystem clean)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Limit to 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  }
});

// Upload PDF and extract text
router.post('/upload', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF file to upload' });
    }

    const { text, pages, wordCount, charCount } = await parsePdf(req.file.buffer);

    if (!text || text.length === 0) {
      return res.status(400).json({ error: 'The PDF seems to be empty or contains scanned images without text layer.' });
    }

    // Insert record in DB
    const newPdf = db.pdfs.insert({
      userId: req.user.id,
      filename: req.file.originalname,
      size: req.file.size,
      text: text, // Store the full extracted text for Q&A matching
      pages,
      wordCount,
      charCount
    });

    // Log action to analytics
    db.analytics.log(req.user.id, 'pdf_uploaded', {
      filename: req.file.originalname,
      pdfId: newPdf.id
    });

    res.status(201).json({
      message: 'PDF uploaded and parsed successfully!',
      pdf: {
        id: newPdf.id,
        filename: newPdf.filename,
        pages: newPdf.pages,
        wordCount: newPdf.wordCount,
        createdAt: newPdf.createdAt
      }
    });
  } catch (error) {
    console.error('PDF Upload/Parsing error:', error);
    res.status(500).json({ error: error.message || 'An error occurred during PDF parsing.' });
  }
});

// Get user's uploaded PDFs
router.get('/my-pdfs', authenticateToken, (req, res) => {
  try {
    const pdfs = db.pdfs.find(p => p.userId === req.user.id).map(p => ({
      id: p.id,
      filename: p.filename,
      size: p.size,
      pages: p.pages,
      wordCount: p.wordCount,
      createdAt: p.createdAt
    }));

    res.json({ pdfs });
  } catch (error) {
    console.error('Fetch PDFs error:', error);
    res.status(500).json({ error: 'Failed to retrieve files' });
  }
});

module.exports = router;
