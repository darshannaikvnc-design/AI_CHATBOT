import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../hooks/useChat.jsx';
import Sidebar from '../components/Sidebar';
import MessageItem from '../components/MessageItem';
import LoadingIndicator from '../components/LoadingIndicator';
import AdminDashboard from '../components/AdminDashboard';
import { Send, FileDown, Trash2, HelpCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';

const ChatPage = ({ isDark, onToggleTheme }) => {
  const { 
    activeRoom, 
    messages, 
    generating, 
    sendMessage, 
    clearChatHistory,
    pdfs,
    activePdfId 
  } = useChat();

  const [input, setInput] = useState('');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to the bottom on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages, generating]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || generating) return;
    
    const textToSend = input.trim();
    setInput('');
    
    try {
      await sendMessage(textToSend);
    } catch (err) {
      alert('Generation error: ' + err.message);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  // Export entire conversation to a beautifully formatted PDF using jsPDF
  const exportToPdf = () => {
    if (messages.length === 0) {
      alert('There is no conversation history to export.');
      return;
    }

    try {
      const doc = new jsPDF();
      let yOffset = 20;

      // Header Brand
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(61, 61, 78); // --text-main color
      doc.text('EcoPastel AI - Sustainability Report', 20, yOffset);
      yOffset += 8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(108, 108, 128); // --text-muted
      doc.text(`Exported on: ${new Date().toLocaleString()}`, 20, yOffset);
      doc.text(`Audit Session: ${activeRoom?.name || 'General'}`, 120, yOffset);
      yOffset += 4;

      doc.line(20, yOffset, 190, yOffset);
      yOffset += 14;

      // Loop through messages
      messages.forEach((msg, idx) => {
        const isUser = msg.role === 'user';
        const sender = isUser ? 'ADVOCATE' : 'ECOPASTEL AI';
        const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // Check page limits
        if (yOffset > 270) {
          doc.addPage();
          yOffset = 20;
        }

        // Sender tag
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(isUser ? 199 : 184, isUser ? 249 : 232, isUser ? 204 : 252); // Soft green/blue tags
        doc.text(`${sender}  (${time})`, 20, yOffset);
        yOffset += 6;

        // Content body text
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor(30, 30, 30);

        // Split text to fit page width bounds
        const splitText = doc.splitTextToSize(msg.content, 160);
        
        splitText.forEach(line => {
          if (yOffset > 270) {
            doc.addPage();
            yOffset = 20;
          }
          doc.text(line, 22, yOffset);
          yOffset += 6;
        });

        yOffset += 6; // Add margin spacing between blocks
      });

      // Save file
      const filename = `ecopastel_${activeRoom?.name?.toLowerCase().replace(/\s+/g, '_') || 'audit'}.pdf`;
      doc.save(filename);
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Failed to generate PDF. Make sure jsPDF is installed properly.');
    }
  };

  const getActivePdfName = () => {
    const activePdf = pdfs.find(p => p.id === activePdfId);
    return activePdf ? activePdf.filename : '';
  };

  const activePdfName = getActivePdfName();

  return (
    <div style={{
      display: 'flex',
      flex: 1,
      height: '100vh',
      width: '100%',
      overflow: 'hidden'
    }}>
      {/* Sidebar Panel */}
      <Sidebar 
        onOpenAdmin={() => setIsAdminOpen(true)} 
        isDark={isDark} 
        onToggleTheme={onToggleTheme} 
      />

      {/* Main Workspace Frame */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '12px 12px 12px 0', // Padding aligned to match sidebar margins
        position: 'relative'
      }}>
        <div className="glass-panel" style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
          background: 'var(--glass-bg)',
          border: '1px solid var(--glass-border)'
        }}>
          
          {/* Active Workspace Header Bar */}
          <div style={{
            padding: '16px 24px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0
          }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: '700' }}>
                {activeRoom ? `💬 ${activeRoom.name}` : 'Select a Chat Room'}
              </h2>
              {activePdfId && (
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'var(--success)',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '0.7rem',
                  fontWeight: '600',
                  marginTop: '4px',
                  color: 'var(--text-main)'
                }}>
                  📄 Context Active: {activePdfName}
                </div>
              )}
            </div>

            {/* Quick Actions Row */}
            {activeRoom && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={exportToPdf} 
                  className="glass-button" 
                  style={{ padding: '8px 14px', fontSize: '0.8rem' }}
                  title="Export entire chat log to PDF"
                >
                  <FileDown size={14} />
                  <span style={{ display: 'none', md: 'inline' }}>Export PDF</span>
                </button>
                <button 
                  onClick={() => {
                    if (confirm('Clear chat logs in this room? This cannot be undone.')) {
                      clearChatHistory();
                    }
                  }} 
                  className="glass-button" 
                  style={{ padding: '8px 14px', fontSize: '0.8rem', color: 'var(--error)' }}
                  title="Clear all messages in this room"
                >
                  <Trash2 size={14} />
                  <span style={{ display: 'none', md: 'inline' }}>Clear Chat</span>
                </button>
              </div>
            )}
          </div>

          {/* Messages Viewport */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            {!activeRoom ? (
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '12px',
                color: 'var(--text-muted)'
              }}>
                🌿 <div style={{ fontSize: '0.95rem' }}>Select or create an audit session in the Sidebar to begin!</div>
              </div>
            ) : messages.length === 0 ? (
              /* Beautiful welcome card if chat is blank */
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '24px',
                textAlign: 'center',
                maxWidth: '560px',
                margin: '0 auto'
              }} className="animate-fade-in">
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #C7F9CC 0%, #E8D5FF 50%, #B8E8FC 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  boxShadow: '0 8px 24px rgba(199, 249, 204, 0.3)'
                }}>
                  🌿
                </div>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '8px' }}>
                    Welcome to EcoPastel AI!
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                    Your conversational environmental auditor. Ask sustainability queries or upload utility bills (PDF) to extract energy numbers and calculate CO2 footprints!
                  </p>
                </div>

                {/* Suggestions Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  width: '100%',
                  marginTop: '12px'
                }}>
                  {[
                    "Analyze my electricity usage",
                    "How do I lower my carbon footprint?",
                    "Calculate average car emissions",
                    "Tips for composting at home"
                  ].map((tip, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setInput(tip)}
                      className="starter-prompt-btn"
                      style={{
                        padding: '12px 16px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        background: 'rgba(255, 255, 255, 0.25)',
                        border: '1px solid var(--glass-border)',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        color: 'var(--text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <HelpCircle size={14} style={{ color: 'var(--text-muted)' }} />
                      <span>{tip}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map(msg => (
                <MessageItem key={msg.id} message={msg} />
              ))
            )}

            {/* AI thinking bubbles */}
            {generating && <LoadingIndicator />}
            
            <div ref={messagesEndRef} />
          </div>

          {/* User Input Tray */}
          {activeRoom && (
            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid var(--border-color)',
              flexShrink: 0
            }}>
              <form onSubmit={handleSend} style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'center'
              }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <textarea 
                    className="glass-input" 
                    placeholder={activePdfId ? "Ask a question about this utility bill..." : "Ask a sustainability question or calculate emissions... (Press Enter)"}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyPress}
                    rows="1"
                    disabled={generating}
                    style={{
                      padding: '14px 16px',
                      resize: 'none',
                      height: '50px',
                      lineHeight: '1.4',
                      borderRadius: '14px'
                    }}
                  />
                </div>
                
                <button 
                  type="submit" 
                  className="glass-button" 
                  disabled={!input.trim() || generating}
                  style={{
                    padding: '14px 20px',
                    borderRadius: '14px',
                    background: input.trim() ? 'var(--success)' : 'rgba(255, 255, 255, 0.2)',
                    color: 'var(--text-main)',
                    border: 'none',
                    cursor: input.trim() && !generating ? 'pointer' : 'default',
                    boxShadow: input.trim() ? '0 4px 12px rgba(199, 249, 204, 0.4)' : 'none',
                    height: '50px'
                  }}
                >
                  <Send size={18} />
                </button>
              </form>
              <div style={{
                textAlign: 'center',
                fontSize: '0.65rem',
                color: 'var(--text-muted)',
                marginTop: '8px'
              }}>
                ⚡ Fast AI completions enabled via Groq SDK • Default: llama-3.3-70b-versatile
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Admin Dashboard Overlay Overlay */}
      {isAdminOpen && (
        <AdminDashboard onClose={() => setIsAdminOpen(false)} />
      )}
    </div>
  );
};

export default ChatPage;
