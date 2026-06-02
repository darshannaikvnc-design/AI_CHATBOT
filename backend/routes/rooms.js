const express = require('express');
const db = require('../services/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all rooms for current user
router.get('/', authenticateToken, (req, res) => {
  try {
    const rooms = db.rooms.find(r => r.userId === req.user.id);
    // Sort rooms by creation date descending
    rooms.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ rooms });
  } catch (error) {
    console.error('Fetch rooms error:', error);
    res.status(500).json({ error: 'Failed to retrieve chat rooms.' });
  }
});

// Create a new room
router.post('/', authenticateToken, (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Room name is required.' });
    }

    const newRoom = db.rooms.insert({
      name: name.trim(),
      userId: req.user.id
    });

    // Log action to analytics
    db.analytics.log(req.user.id, 'room_created', {
      roomId: newRoom.id,
      roomName: newRoom.name
    });

    res.status(201).json({
      message: 'Chat room created successfully.',
      room: newRoom
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ error: 'Failed to create chat room.' });
  }
});

// Delete a room
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;

    // Check if room belongs to user
    const room = db.rooms.findOne(r => r.id === id && r.userId === req.user.id);
    if (!room) {
      return res.status(404).json({ error: 'Chat room not found or access denied.' });
    }

    db.rooms.delete(id);

    // Log action to analytics
    db.analytics.log(req.user.id, 'room_deleted', {
      roomId: id,
      roomName: room.name
    });

    res.json({ message: 'Chat room and its messages deleted successfully.' });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ error: 'Failed to delete chat room.' });
  }
});

module.exports = router;
