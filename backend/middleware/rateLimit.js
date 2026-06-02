const rateLimit = require('express-rate-limit');

// General API rate limiter: 150 requests per 15 minutes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP, please try again after 15 minutes.'
  }
});

// Stricter rate limiter for chatbot generations and authorization: 30 requests per 5 minutes
const strictLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Generations/Authentication rate limit exceeded. Please wait 5 minutes.'
  }
});

module.exports = {
  generalLimiter,
  strictLimiter
};
