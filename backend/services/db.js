const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to get filepath for a collection
const getFilePath = (collection) => path.join(DATA_DIR, `${collection}.json`);

// Helper to read a collection
const readCollection = (collection) => {
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    return [];
  }
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error(`Error reading database collection ${collection}:`, err);
    return [];
  }
};

// Helper to write a collection
const writeCollection = (collection, data) => {
  const filePath = getFilePath(collection);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error(`Error writing database collection ${collection}:`, err);
    return false;
  }
};

// Auto-increment / unique ID generator
const generateId = () => Math.random().toString(36).substring(2, 11);

const db = {
  // --- USERS ---
  users: {
    find: () => readCollection('users'),
    findOne: (filterFn) => readCollection('users').find(filterFn),
    insert: (user) => {
      const users = readCollection('users');
      const newUser = {
        id: generateId(),
        isAdmin: users.length === 0, // First user is Admin
        createdAt: new Date().toISOString(),
        ...user
      };
      users.push(newUser);
      writeCollection('users', users);
      return newUser;
    }
  },

  // --- CHAT ROOMS ---
  rooms: {
    find: (filterFn) => {
      const rooms = readCollection('rooms');
      return filterFn ? rooms.filter(filterFn) : rooms;
    },
    findOne: (filterFn) => readCollection('rooms').find(filterFn),
    insert: (room) => {
      const rooms = readCollection('rooms');
      const newRoom = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        ...room
      };
      rooms.push(newRoom);
      writeCollection('rooms', rooms);
      return newRoom;
    },
    delete: (id) => {
      let rooms = readCollection('rooms');
      rooms = rooms.filter(room => room.id !== id);
      writeCollection('rooms', rooms);

      // Clean up messages in that room too
      let messages = readCollection('messages');
      messages = messages.filter(msg => msg.roomId !== id);
      writeCollection('messages', messages);
      return true;
    }
  },

  // --- MESSAGES ---
  messages: {
    find: (filterFn) => {
      const messages = readCollection('messages');
      return filterFn ? messages.filter(filterFn) : messages;
    },
    insert: (message) => {
      const messages = readCollection('messages');
      const newMessage = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        ...message
      };
      messages.push(newMessage);
      writeCollection('messages', messages);
      return newMessage;
    },
    deleteByRoom: (roomId) => {
      let messages = readCollection('messages');
      messages = messages.filter(msg => msg.roomId !== roomId);
      writeCollection('messages', messages);
      return true;
    }
  },

  // --- PDF UPLOADS ---
  pdfs: {
    find: (filterFn) => {
      const pdfs = readCollection('pdfs');
      return filterFn ? pdfs.filter(filterFn) : pdfs;
    },
    findOne: (filterFn) => readCollection('pdfs').find(filterFn),
    insert: (pdf) => {
      const pdfs = readCollection('pdfs');
      const newPdf = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        ...pdf
      };
      pdfs.push(newPdf);
      writeCollection('pdfs', pdfs);
      return newPdf;
    }
  },

  // --- ANALYTICS & LOGGING ---
  analytics: {
    find: (filterFn) => {
      const logs = readCollection('analytics');
      return filterFn ? logs.filter(filterFn) : logs;
    },
    log: (userId, action, details = {}) => {
      const logs = readCollection('analytics');
      const newLog = {
        id: generateId(),
        userId,
        action, // 'login', 'chat_sent', 'pdf_uploaded', 'room_created', 'export_pdf'
        details,
        timestamp: new Date().toISOString()
      };
      logs.push(newLog);
      writeCollection('analytics', logs);
      return newLog;
    }
  }
};

module.exports = db;
