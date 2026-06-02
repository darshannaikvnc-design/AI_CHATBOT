import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { X, Users, MessageSquare, FileText, Activity, ShieldAlert } from 'lucide-react';

const AdminDashboard = ({ onClose }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'logs'

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(10px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          🌸 <div style={{ marginTop: '12px', fontWeight: '500' }}>Assembling Administrative Insights...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(10px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div className="glass-panel" style={{ padding: '30px', maxWidth: '400px', textAlign: 'center' }}>
          <ShieldAlert size={48} style={{ color: '#FFCCD5', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '8px', fontWeight: '600' }}>Security Error</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '20px' }}>{error}</p>
          <button className="glass-button" onClick={onClose} style={{ margin: '0 auto' }}>Close Dashboard</button>
        </div>
      </div>
    );
  }

  // Calculate chart parameters for SVG chart
  const breakdowns = stats.activityBreakdown;
  const maxVal = Math.max(...Object.values(breakdowns), 1);
  const chartHeight = 150;
  const chartWidth = 360;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.35)',
      backdropFilter: 'blur(8px)',
      zIndex: 90,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div className="glass-panel animate-fade-in" style={{
        width: '100%',
        maxWidth: '1000px',
        height: '90vh',
        background: 'var(--bg-gradient)',
        boxShadow: 'var(--glass-shadow)',
        border: '1px solid var(--glass-border)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header Block */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>🌿 EcoPastel AI Auditor Dashboard</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Administrative sustainability metrics & system activity log</span>
          </div>
          <button onClick={onClose} style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-main)',
            cursor: 'pointer',
            padding: '4px'
          }}>
            <X size={24} />
          </button>
        </div>

        {/* Tab Selection */}
        <div style={{
          padding: '0 24px',
          display: 'flex',
          gap: '12px',
          borderBottom: '1px solid var(--border-color)'
        }}>
          {['overview', 'advocates list', 'audit logs'].map((tab, idx) => {
            const tabValues = ['overview', 'users', 'logs'];
            return (
              <button 
                key={tab}
                onClick={() => setActiveTab(tabValues[idx])}
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderBottom: activeTab === tabValues[idx] ? '3px solid var(--success)' : '3px solid transparent',
                  color: activeTab === tabValues[idx] ? 'var(--text-main)' : 'var(--text-muted)',
                  padding: '12px 16px',
                  fontSize: '0.9rem',
                  fontWeight: activeTab === tabValues[idx] ? '600' : '400',
                  cursor: 'pointer',
                  textTransform: 'capitalize'
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Core Cards Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px'
              }}>
                <div className="admin-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Audited Users</span>
                    <Users size={20} style={{ color: '#B8E8FC' }} />
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', margin: '4px 0' }}>{stats.totalUsers}</h3>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total registered advocates</span>
                </div>

                <div className="admin-card success">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Audit Sessions</span>
                    <MessageSquare size={20} style={{ color: '#C7F9CC' }} />
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', margin: '4px 0' }}>{stats.totalRooms}</h3>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Multi-turn context sessions</span>
                </div>

                <div className="admin-card accent">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Eco-Advice Exchanged</span>
                    <Activity size={20} style={{ color: '#FFD6E0' }} />
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', margin: '4px 0' }}>{stats.totalMessages}</h3>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total queries & advice given</span>
                </div>

                <div className="admin-card secondary">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Utility Bills Audited</span>
                    <FileText size={20} style={{ color: '#E8D5FF' }} />
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', margin: '4px 0' }}>{stats.totalPdfs}</h3>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total bills & invoices parsed</span>
                </div>
              </div>

              {/* Chart & Stats Breakdown Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
                gap: '24px',
                marginTop: '12px'
              }}>
                {/* Custom SVG Bar Chart */}
                <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '16px' }}>Eco Audits Volume</h4>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
                      {Object.entries(breakdowns).map(([key, value], idx) => {
                        const barHeight = (value / maxVal) * (chartHeight - 40);
                        const x = idx * (chartWidth / 5) + 20;
                        const y = chartHeight - barHeight - 20;
                        const colors = ['#B8E8FC', '#E8D5FF', '#FFD6E0', '#C7F9CC', '#FFCCD5'];
                        const labels = ['Login', 'Register', 'Advice', 'Bill Up', 'Reset'];
                        
                        return (
                          <g key={key}>
                            {/* Value tooltip */}
                            <text x={x + 20} y={y - 8} textAnchor="middle" style={{ fontSize: '0.75rem', fill: 'var(--text-main)', fontWeight: '600' }}>
                              {value}
                            </text>
                            {/* Bar element */}
                            <rect 
                              x={x} 
                              y={y} 
                              width="40" 
                              height={barHeight} 
                              rx="6"
                              fill={colors[idx]}
                              style={{ transition: 'all 0.3s' }}
                            />
                            {/* Name label */}
                            <text x={x + 20} y={chartHeight - 2} textAnchor="middle" style={{ fontSize: '0.7rem', fill: 'var(--text-muted)' }}>
                              {labels[idx]}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* Additional analytics details */}
                <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '600' }}>Local DB Node Status</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,0,0,0.04)', paddingBottom: '4px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Persistence Engine:</span>
                      <strong style={{ fontWeight: '600' }}>JsonDB File System</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,0,0,0.04)', paddingBottom: '4px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>DB Target Directory:</span>
                      <code style={{ fontSize: '0.75rem' }}>backend/data/</code>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,0,0,0.04)', paddingBottom: '4px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>CORS Scope:</span>
                      <strong style={{ fontWeight: '600', color: '#C7F9CC' }}>🟢 Enabled (Dev)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>LLM Integrator:</span>
                      <strong style={{ fontWeight: '600' }}>Groq SDK (Llama 3.3)</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* USERS LIST TAB */}
          {activeTab === 'users' && (
            <div className="glass-panel" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(0,0,0,0.05)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600' }}>Username</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600' }}>Role</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600' }}>Registered On</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600' }}>Sessions</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600' }}>Interactions</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600' }}>Bills</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.usersList.map(item => (
                    <tr key={item.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                      <td style={{ padding: '10px 16px', fontWeight: '500' }}>{item.username}</td>
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          background: item.isAdmin ? 'var(--secondary)' : 'var(--success)',
                        }}>
                          {item.isAdmin ? 'Chief Auditor' : 'Advocate'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 16px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '10px 16px', textAlign: 'center' }}>{item.roomsCount}</td>
                      <td style={{ padding: '10px 16px', textAlign: 'center' }}>{item.messagesCount}</td>
                      <td style={{ padding: '10px 16px', textAlign: 'center' }}>{item.pdfsCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SYSTEM LOGS TAB */}
          {activeTab === 'logs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>Recent Operations Audit (Max 30)</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {stats.recentLogs.map(log => {
                  let actionColor = 'var(--text-main)';
                  if (log.action === 'login') actionColor = '#B8E8FC';
                  if (log.action === 'register') actionColor = '#E8D5FF';
                  if (log.action === 'pdf_uploaded') actionColor = '#C7F9CC';
                  if (log.action === 'chat_sent') actionColor = '#FFD6E0';

                  return (
                    <div 
                      key={log.id} 
                      className="glass-panel" 
                      style={{
                        padding: '10px 16px',
                        borderRadius: '12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.8rem',
                        gap: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        <span style={{ fontWeight: '600' }}>{log.username}</span>
                        <span style={{
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.65rem',
                          background: actionColor,
                          fontWeight: 'bold',
                          color: '#333'
                        }}>
                          {log.action.toUpperCase()}
                        </span>
                        <span style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {JSON.stringify(log.details)}
                        </span>
                      </div>
                      <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
        
        {/* Footer actions */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'flex-end',
          background: 'rgba(0,0,0,0.02)'
        }}>
          <button className="glass-button" onClick={onClose}>Close Controls</button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
