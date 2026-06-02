import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useChat } from '../hooks/useChat.jsx';
import { 
  MessageSquare, 
  Plus, 
  Trash2, 
  LogOut, 
  Moon, 
  Sun, 
  BarChart2, 
  Paperclip, 
  FileText,
  User
} from 'lucide-react';

const Sidebar = ({ onOpenAdmin, isDark, onToggleTheme }) => {
  const { user, logout } = useAuth();
  const { 
    rooms, 
    activeRoom, 
    selectRoom, 
    createRoom, 
    deleteRoom,
    pdfs,
    activePdfId,
    selectPdfId,
    uploadPdfFile,
    loadingPdfs
  } = useChat();

  const [newRoomName, setNewRoomName] = useState('');
  const [isAddingRoom, setIsAddingRoom] = useState(false);

  const handleCreateRoomSubmit = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    try {
      await createRoom(newRoomName.trim());
      setNewRoomName('');
      setIsAddingRoom(false);
    } catch (err) {
      alert('Error creating room: ' + err.message);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert('Please upload PDF documents only.');
      return;
    }

    try {
      await uploadPdfFile(file);
    } catch (err) {
      alert('Failed to process document: ' + err.message);
    }
  };

  return (
    <aside className="glass-panel animate-slide-in" style={{
      width: '320px',
      height: 'calc(100vh - 24px)',
      margin: '12px',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--glass-border)',
      zIndex: 10,
      flexShrink: 0
    }}>
      {/* Brand Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #C7F9CC 0%, #E8D5FF 50%, #B8E8FC 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 16px rgba(199, 249, 204, 0.4)',
          fontSize: '1.3rem'
        }}>
          🌿
        </div>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.5px' }}>EcoPastel AI</h1>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sustainability Auditor</span>
        </div>
      </div>

      {/* New Room Creator */}
      <div>
        {isAddingRoom ? (
          <form onSubmit={handleCreateRoomSubmit} style={{ display: 'flex', gap: '8px' }}>
            <input 
              type="text" 
              className="glass-input" 
              placeholder="Session name..." 
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              autoFocus
              style={{ padding: '8px 12px', fontSize: '0.85rem' }}
            />
            <button type="submit" className="glass-button" style={{
              padding: '8px 12px',
              background: 'var(--success)'
            }}>
              <Plus size={16} />
            </button>
            <button 
              type="button" 
              className="glass-button" 
              onClick={() => setIsAddingRoom(false)}
              style={{ padding: '8px 12px', background: 'var(--error)' }}
            >
              ✕
            </button>
          </form>
        ) : (
          <button 
            className="glass-button" 
            onClick={() => setIsAddingRoom(true)}
            style={{
              width: '100%',
              justifyContent: 'center',
              background: 'var(--success)',
              boxShadow: '0 4px 10px rgba(199, 249, 204, 0.4)'
            }}
          >
            <Plus size={18} />
            <span>New Audit Session</span>
          </button>
        )}
      </div>

      {/* Chat Rooms List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, overflowY: 'auto' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Audit Sessions
        </span>
        {rooms.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0', fontSize: '0.85rem' }}>
            No audit sessions created yet.
          </div>
        ) : (
          rooms.map(room => {
            const isActive = activeRoom?.id === room.id;
            return (
              <div 
                key={room.id}
                onClick={() => selectRoom(room)}
                className="glass-panel"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  background: isActive ? 'var(--success)' : 'rgba(255, 255, 255, 0.2)',
                  borderColor: isActive ? 'var(--success)' : 'var(--glass-border)',
                  boxShadow: isActive ? '0 4px 12px rgba(199, 249, 204, 0.2)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                  <MessageSquare size={16} style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: isActive ? '600' : '400', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {room.name}
                  </span>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if(confirm(`Are you sure you want to delete "${room.name}"?`)) {
                      deleteRoom(room.id);
                    }
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    opacity: isActive ? 1 : 0.4,
                    padding: '2px'
                  }}
                  className="delete-room-btn"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* PDF Upload Q&A Context Section */}
      <div className="glass-panel" style={{
        padding: '16px',
        borderRadius: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: 'rgba(255, 255, 255, 0.15)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
            Bills & Receipts (PDF)
          </span>
          <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <input type="file" accept=".pdf" onChange={handleFileUpload} style={{ display: 'none' }} />
            <Paperclip size={14} style={{ color: 'var(--text-muted)' }} />
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '120px', overflowY: 'auto' }}>
          {loadingPdfs && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Processing bill...</div>}
          {pdfs.length === 0 ? (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No bills uploaded. Attach a PDF bill to audit.</div>
          ) : (
            pdfs.map(pdf => {
              const isSelected = activePdfId === pdf.id;
              return (
                <div 
                  key={pdf.id}
                  onClick={() => selectPdfId(pdf.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 8px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    background: isSelected ? 'var(--success)' : 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--success)' : 'transparent',
                    overflow: 'hidden'
                  }}
                >
                  <FileText size={12} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {pdf.filename}
                  </span>
                  {isSelected && <span style={{ fontSize: '0.65rem', fontWeight: 'bold' }}>AUDITED</span>}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Sidebar Footer Operations */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Toggle settings row */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {/* Theme switcher */}
          <button onClick={onToggleTheme} className="glass-button" style={{ flex: 1, padding: '8px 12px', justifyContent: 'center' }}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            <span style={{ fontSize: '0.8rem' }}>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {/* Admin panel activation */}
          {user?.isAdmin && (
            <button 
              onClick={onOpenAdmin} 
              className="glass-button" 
              style={{
                flex: 1,
                padding: '8px 12px',
                justifyContent: 'center',
                background: 'var(--secondary)'
              }}
            >
              <BarChart2 size={16} />
              <span style={{ fontSize: '0.8rem' }}>Dashboard</span>
            </button>
          )}
        </div>

        {/* User Card & Logout */}
        <div className="glass-panel" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 14px',
          borderRadius: '16px',
          background: 'rgba(255, 255, 255, 0.25)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--glass-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--glass-border)'
            }}>
              <User size={14} />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.username}
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                {user?.isAdmin ? 'Chief Auditor' : 'Eco Advocate'}
              </div>
            </div>
          </div>

          <button onClick={logout} style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '4px'
          }} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
