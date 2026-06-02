const express = require('express');
const db = require('../services/db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get admin statistics (requires admin validation)
router.get('/stats', requireAdmin, (req, res) => {
  try {
    const allUsers = db.users.find();
    const allRooms = db.rooms.find();
    const allMessages = db.messages.find();
    const allPdfs = db.pdfs.find();
    const allLogs = db.analytics.find();

    // 1. Calculate General Totals
    const stats = {
      totalUsers: allUsers.length,
      totalRooms: allRooms.length,
      totalMessages: allMessages.length,
      totalPdfs: allPdfs.length,
      
      // Calculate breakdown of activity logs
      activityBreakdown: {
        login: allLogs.filter(l => l.action === 'login').length,
        register: allLogs.filter(l => l.action === 'register').length,
        chatSent: allLogs.filter(l => l.action === 'chat_sent').length,
        pdfUploaded: allLogs.filter(l => l.action === 'pdf_uploaded').length,
        clearChat: allLogs.filter(l => l.action === 'clear_chat').length,
      },

      // Calculate recent logs list (last 30 logs, newest first)
      recentLogs: allLogs.slice(-30).reverse().map(log => {
        const user = allUsers.find(u => u.id === log.userId);
        return {
          id: log.id,
          username: user ? user.username : 'Unknown User',
          action: log.action,
          details: log.details,
          timestamp: log.timestamp
        };
      }),

      // User details list
      usersList: allUsers.map(user => {
        const userRooms = allRooms.filter(r => r.userId === user.id).length;
        const userMessages = allMessages.filter(m => m.userId === user.id).length;
        const userPdfs = allPdfs.filter(p => p.userId === user.id).length;
        
        return {
          id: user.id,
          username: user.username,
          isAdmin: user.isAdmin,
          createdAt: user.createdAt,
          roomsCount: userRooms,
          messagesCount: userMessages,
          pdfsCount: userPdfs
        };
      })
    };

    res.json(stats);
  } catch (error) {
    console.error('Fetch admin stats error:', error);
    res.status(500).json({ error: 'Failed to extract administrative analytics data.' });
  }
});

module.exports = router;
