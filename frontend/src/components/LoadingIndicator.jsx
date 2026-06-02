import React from 'react';

const LoadingIndicator = () => {
  return (
    <div className="message-container assistant animate-fade-in" style={{
      display: 'flex',
      alignSelf: 'flex-start',
      margin: '8px 0',
      width: 'max-content'
    }}>
      {/* Bot Icon */}
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #B8E8FC 0%, #E8D5FF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: '12px',
        fontSize: '1.1rem',
        boxShadow: '0 4px 8px rgba(184, 232, 252, 0.3)'
      }}>
        ✨
      </div>

      {/* Bubble Container */}
      <div className="glass-panel" style={{
        padding: '14px 20px',
        borderRadius: '0 20px 20px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: '#B8E8FC',
          animation: 'bounce 1s infinite alternate',
          animationDelay: '0s'
        }}></div>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: '#E8D5FF',
          animation: 'bounce 1s infinite alternate',
          animationDelay: '0.2s'
        }}></div>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: '#FFD6E0',
          animation: 'bounce 1s infinite alternate',
          animationDelay: '0.4s'
        }}></div>
      </div>
    </div>
  );
};

export default LoadingIndicator;
