const jwt = require('jsonwebtoken');
const db = require('../services/db');

const JWT_SECRET = process.env.JWT_SECRET || 'pastelchat-default-secret-key-12345';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    // Verify user still exists
    const user = db.users.findOne(u => u.id === decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'User no longer exists' });
    }

    req.user = {
      id: user.id,
      username: user.username,
      isAdmin: user.isAdmin
    };
    next();
  });
};

const requireAdmin = (req, res, next) => {
  authenticateToken(req, res, () => {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Administrative access required' });
    }
    next();
  });
};

module.exports = {
  authenticateToken,
  requireAdmin,
  JWT_SECRET
};
