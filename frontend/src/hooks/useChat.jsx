import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './useAuth.jsx';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [activePdfId, setActivePdfId] = useState(null);
  
  // Loading flags
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingPdfs, setLoadingPdfs] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  // Fetch rooms and PDFs on user state initialization
  useEffect(() => {
    if (user) {
      fetchRooms();
      fetchPdfs();
    } else {
      setRooms([]);
      setActiveRoom(null);
      setMessages([]);
      setPdfs([]);
      setActivePdfId(null);
    }
  }, [user]);

  // Load chat history when active room changes
  useEffect(() => {
    if (activeRoom) {
      fetchChatHistory(activeRoom.id);
    } else {
      setMessages([]);
    }
  }, [activeRoom]);

  const fetchRooms = async () => {
    setLoadingRooms(true);
    try {
      const data = await api.rooms.getAll();
      setRooms(data.rooms);
      // Auto select first room if none is selected and list is not empty
      if (data.rooms.length > 0 && !activeRoom) {
        setActiveRoom(data.rooms[0]);
      }
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    } finally {
      setLoadingRooms(false);
    }
  };

  const fetchPdfs = async () => {
    setLoadingPdfs(true);
    try {
      const data = await api.pdf.getMyPdfs();
      setPdfs(data.pdfs);
    } catch (err) {
      console.error('Failed to fetch PDFs:', err);
    } finally {
      setLoadingPdfs(false);
    }
  };

  const fetchChatHistory = async (roomId) => {
    setLoadingHistory(true);
    setError(null);
    try {
      const data = await api.chat.getHistory(roomId);
      setMessages(data.messages);
    } catch (err) {
      setError(err.message || 'Failed to load chat history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const createRoom = async (name) => {
    setError(null);
    try {
      const data = await api.rooms.create(name);
      setRooms(prev => [data.room, ...prev]);
      setActiveRoom(data.room);
      return data.room;
    } catch (err) {
      setError(err.message || 'Failed to create room.');
      throw err;
    }
  };

  const deleteRoom = async (roomId) => {
    setError(null);
    try {
      await api.rooms.delete(roomId);
      setRooms(prev => prev.filter(r => r.id !== roomId));
      if (activeRoom?.id === roomId) {
        setActiveRoom(rooms.find(r => r.id !== roomId) || null);
      }
    } catch (err) {
      setError(err.message || 'Failed to delete room.');
      throw err;
    }
  };

  const clearChatHistory = async () => {
    if (!activeRoom) return;
    setError(null);
    try {
      await api.chat.clearHistory(activeRoom.id);
      setMessages([]);
    } catch (err) {
      setError(err.message || 'Failed to clear chat history.');
    }
  };

  const sendMessage = async (text) => {
    if (!activeRoom || !text.trim()) return;
    
    setError(null);
    setGenerating(true);

    // Create a temporary message payload to instantly render on UI for nice feel
    const tempUserMsg = {
      id: `temp-user-${Date.now()}`,
      role: 'user',
      content: text,
      pdfId: activePdfId,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const data = await api.chat.sendMessage(text, activeRoom.id, activePdfId);
      
      // Replace temporary messages with actual database payloads
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== tempUserMsg.id);
        return [...filtered, data.userMessage, data.assistantMessage];
      });
    } catch (err) {
      setError(err.message || 'Failed to generate response.');
      
      // Remove temporary user message since transmission failed
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
      throw err;
    } finally {
      setGenerating(false);
    }
  };

  const uploadPdfFile = async (file) => {
    setLoadingPdfs(true);
    setError(null);
    try {
      const data = await api.pdf.upload(file);
      setPdfs(prev => [data.pdf, ...prev]);
      setActivePdfId(data.pdf.id); // Auto-select the newly uploaded PDF
      return data.pdf;
    } catch (err) {
      setError(err.message || 'Failed to upload PDF.');
      throw err;
    } finally {
      setLoadingPdfs(false);
    }
  };

  const value = {
    rooms,
    activeRoom,
    messages,
    pdfs,
    activePdfId,
    loadingRooms,
    loadingHistory,
    loadingPdfs,
    generating,
    error,
    createRoom,
    deleteRoom,
    selectRoom: (room) => {
      setActiveRoom(room);
      setActivePdfId(null); // Reset active PDF reference on room switch
    },
    clearChatHistory,
    sendMessage,
    uploadPdfFile,
    selectPdfId: (pdfId) => {
      setActivePdfId(prev => prev === pdfId ? null : pdfId);
    }
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
