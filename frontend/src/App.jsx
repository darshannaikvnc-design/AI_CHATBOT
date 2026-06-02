import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import { ChatProvider } from './hooks/useChat.jsx';
import AuthPage from './pages/AuthPage';
import ChatPage from './pages/ChatPage';

const AppContent = ({ isDark, onToggleTheme }) => {
  const { user, loading } = useAuth();

  // Fullscreen premium loader during token validations
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FFF7F0 0%, #FFF0F5 50%, #F0F8FF 100%)',
        fontFamily: "'Poppins', sans-serif"
      }}>
        {/* Soft breathing pastel circle */}
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #B8E8FC 0%, #E8D5FF 50%, #FFD6E0 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          boxShadow: '0 8px 32px rgba(184, 232, 252, 0.3)',
          animation: 'pulse 2s infinite alternate'
        }}>
          🌸
        </div>
        <div style={{
          marginTop: '20px',
          fontSize: '1rem',
          fontWeight: '600',
          color: '#3D3D4E',
          letterSpacing: '0.5px'
        }}>
          PastelChat AI is loading...
        </div>
      </div>
    );
  }

  // Switch screens reactively based on Auth session status
  if (!user) {
    return <AuthPage />;
  }

  return <ChatPage isDark={isDark} onToggleTheme={onToggleTheme} />;
};

const App = () => {
  // Read theme setting from localStorage to persist user choice
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('pastelchat_theme') === 'dark';
  });

  // Apply changes to document tag on toggle
  useEffect(() => {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('pastelchat_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('pastelchat_theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <AuthProvider>
      <ChatProvider>
        <AppContent isDark={isDark} onToggleTheme={toggleTheme} />
      </ChatProvider>
    </AuthProvider>
  );
};

export default App;
