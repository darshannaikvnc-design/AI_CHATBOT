const express = require('express');
const db = require('../services/db');
const { generateResponse } = require('../services/groq');
const { authenticateToken } = require('../middleware/auth');
const { strictLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const hasLiveGroqKey = !!process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_api_key_here' && process.env.GROQ_API_KEY.trim() !== '';

const replaceOfflineWelcomeText = (messages) => {
  if (!hasLiveGroqKey) return messages;

  return messages.map((msg) => {
    if (msg.role === 'assistant' && msg.content.includes('Offline Demo Mode')) {
      return {
        ...msg,
        content: `✨ **Hello! Welcome to EcoPastel AI.**\n\nI am your conversational sustainability coach, now running in **Live Mode** with a valid GROQ_API_KEY configured in the backend.\n\n### How would you like to start?\n* 📊 **Calculate my footprint** (Type *"Calculate my carbon footprint"* to see emissions comparison tables).\n* 📄 **Audit a Utility Bill** (Click the paperclip in the sidebar to upload a sample bill PDF and see text analysis).\n* 💡 **Get home eco tips** (Type *"Give me composting tips"* for household sustainability guidelines).\n* 🖥️ **Check the Auditor Dashboard** (Click **Dashboard** in the sidebar footer to view system logs and active users).`
      };
    }

    return msg;
  });
};

// Get message history for a specific room
router.get('/room/:roomId', authenticateToken, (req, res) => {
  try {
    const { roomId } = req.params;

    // Check if room exists and belongs to user
    const room = db.rooms.findOne(r => r.id === roomId && r.userId === req.user.id);
    if (!room) {
      return res.status(404).json({ error: 'Chat room not found or access denied.' });
    }

    const messages = db.messages.find(m => m.roomId === roomId && m.userId === req.user.id);
    res.json({ messages: replaceOfflineWelcomeText(messages) });
  } catch (error) {
    console.error('Fetch messages error:', error);
    res.status(500).json({ error: 'Failed to retrieve message history.' });
  }
});

// Clear messages in a room
router.delete('/room/:roomId/clear', authenticateToken, (req, res) => {
  try {
    const { roomId } = req.params;

    const room = db.rooms.findOne(r => r.id === roomId && r.userId === req.user.id);
    if (!room) {
      return res.status(404).json({ error: 'Chat room not found or access denied.' });
    }

    db.messages.deleteByRoom(roomId);
    
    // Log action to analytics
    db.analytics.log(req.user.id, 'clear_chat', { roomId });

    res.json({ message: 'Chat history cleared successfully.' });
  } catch (error) {
    console.error('Clear chat error:', error);
    res.status(500).json({ error: 'Failed to clear chat history.' });
  }
});

// Send message & generate response from Groq
router.post('/', authenticateToken, strictLimiter, async (req, res) => {
  try {
    const { message, roomId, pdfId } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    if (!roomId) {
      return res.status(400).json({ error: 'Room ID is required.' });
    }

    // Verify room ownership
    const room = db.rooms.findOne(r => r.id === roomId && r.userId === req.user.id);
    if (!room) {
      return res.status(404).json({ error: 'Chat room not found or access denied.' });
    }

    // Save User message
    const userMsg = db.messages.insert({
      roomId,
      userId: req.user.id,
      role: 'user',
      content: message,
      pdfId: pdfId || null
    });

    // Check if there is an associated PDF text to feed into LLM prompt context
    let pdfContext = null;
    if (pdfId) {
      const pdf = db.pdfs.findOne(p => p.id === pdfId && p.userId === req.user.id);
      if (pdf) {
        pdfContext = pdf.text;
      }
    }

    // Retrieve last 12 messages in this room to maintain sliding context window
    const recentMessages = db.messages.find(m => m.roomId === roomId).slice(-12);

    // Generate AI response
    const aiAnswerContent = await generateResponse(recentMessages, pdfContext);

    // Save Assistant message
    const assistantMsg = db.messages.insert({
      roomId,
      userId: req.user.id,
      role: 'assistant',
      content: aiAnswerContent,
      pdfId: pdfId || null
    });

    // Log chat to analytics
    db.analytics.log(req.user.id, 'chat_sent', {
      roomId,
      pdfIncluded: !!pdfId,
      userMessageLength: message.length,
      aiResponseLength: aiAnswerContent.length
    });

    res.status(201).json({
      userMessage: userMsg,
      assistantMessage: assistantMsg
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'An error occurred while generating the AI response.' });
  }
});

module.exports = router;
