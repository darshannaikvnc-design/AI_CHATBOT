require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { generalLimiter } = require('./middleware/rateLimit');

// Route Imports
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const roomRoutes = require('./routes/rooms');
const pdfRoutes = require('./routes/pdf');
const adminRoutes = require('./routes/admin');

// Initialize Express App
const app = express();
const PORT = process.env.PORT || 5000;

// Global Middleware
app.use(cors({
  origin: '*', // Allow all origins for local testing and presentation
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Attach general rate limiting to all requests
app.use(generalLimiter);

// Simple Request Logging Middleware for easy presentation tracking
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes Mapping
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/admin', adminRoutes);

// Root Endpoint - Server Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    project: 'EcoPastel AI API Server',
    engine: 'Express Node.js',
    model: 'llama-3.3-70b-versatile',
    groqMode: process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_api_key_here' && process.env.GROQ_API_KEY.trim() !== '' ? 'live' : 'demo',
    timestamp: new Date().toISOString()
  });
});

// Fallback Route for non-existing endpoints
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  
  // Multer upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File size too large! Max file size limit is 5MB.' });
  }

  res.status(500).json({
    error: err.message || 'A critical server error occurred. Please check logs.'
  });
});

// Boot up server
app.listen(PORT, () => {
  console.log('==================================================');
  console.log(`🌸 PastelChat AI Server running on http://localhost:${PORT}`);
  console.log(`📂 Database records are persisting in backend/data/`);
  console.log(`🔑 GROQ API Key: ${process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_api_key_here' ? 'FOUND' : 'MISSING / DEMO MODE'}`);
  console.log('==================================================');
});
