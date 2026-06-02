import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { User, Lock, Sparkles, AlertCircle } from 'lucide-react';

const AuthPage = () => {
  const { login, register } = useAuth();
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please populate all credential inputs.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    try {
      if (isLoginTab) {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication operation failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTab = () => {
    setIsLoginTab(prev => !prev);
    setUsername('');
    setPassword('');
    setErrorMsg('');
  };

  return (
    <div style={{
      flex: 1,
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative Floating Pastel Bubbles for stunning first look */}
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, #B8E8FC 0%, rgba(255,255,255,0) 70%)',
        top: '-50px',
        left: '-50px',
        zIndex: 0,
        opacity: 0.6,
        animation: 'pulse 6s infinite alternate'
      }}></div>
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, #FFD6E0 0%, rgba(255,255,255,0) 70%)',
        bottom: '-100px',
        right: '-100px',
        zIndex: 0,
        opacity: 0.6,
        animation: 'pulse 8s infinite alternate-reverse'
      }}></div>
      <div style={{
        position: 'absolute',
        width: '250px',
        height: '250px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, #E8D5FF 0%, rgba(255,255,255,0) 70%)',
        top: '50%',
        left: '60%',
        zIndex: 0,
        opacity: 0.4,
        animation: 'pulse 7s infinite alternate'
      }}></div>

      {/* Main Glassmorphic Form Card */}
      <div className="glass-panel animate-fade-in" style={{
        width: '100%',
        maxWidth: '440px',
        padding: '40px',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        boxShadow: 'var(--glass-shadow)',
        zIndex: 1
      }}>
        {/* Logo / Header info */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, #C7F9CC 0%, #E8D5FF 50%, #B8E8FC 100%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
            fontSize: '1.6rem',
            boxShadow: '0 8px 24px rgba(199, 249, 204, 0.4)'
          }}>
            🌿
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', letterSpacing: '-0.5px' }}>EcoPastel AI</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {isLoginTab ? 'Login to continue your eco audits' : 'Create an account to start your carbon audits'}
          </p>
        </div>

        {/* Tab switch buttons */}
        <div style={{
          display: 'flex',
          background: 'rgba(0, 0, 0, 0.03)',
          padding: '4px',
          borderRadius: '12px',
          marginBottom: '24px'
        }}>
          <button 
            type="button" 
            onClick={() => !isLoginTab && toggleTab()}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              background: isLoginTab ? 'var(--text-white)' : 'transparent',
              color: isLoginTab ? 'var(--text-main)' : 'var(--text-muted)',
              fontWeight: isLoginTab ? '600' : '400',
              borderRadius: '8px',
              cursor: 'pointer',
              boxShadow: isLoginTab ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
            }}
          >
            Sign In
          </button>
          <button 
            type="button" 
            onClick={() => isLoginTab && toggleTab()}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              background: !isLoginTab ? 'var(--text-white)' : 'transparent',
              color: !isLoginTab ? 'var(--text-main)' : 'var(--text-muted)',
              fontWeight: !isLoginTab ? '600' : '400',
              borderRadius: '8px',
              cursor: 'pointer',
              boxShadow: !isLoginTab ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
            }}
          >
            Register
          </button>
        </div>

        {/* Error Notification Block */}
        {errorMsg && (
          <div className="glass-panel" style={{
            background: 'var(--error)',
            border: '1px solid rgba(255, 0, 0, 0.05)',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.85rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Username */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Username</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <User size={16} />
              </span>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="e.g. Darshan"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={{ paddingLeft: '44px' }}
                disabled={submitting}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <Lock size={16} />
              </span>
              <input 
                type="password" 
                className="glass-input" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '44px' }}
                disabled={submitting}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="glass-button" 
            disabled={submitting}
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '12px',
              background: 'linear-gradient(135deg, #C7F9CC 0%, #E8D5FF 100%)',
              color: 'var(--text-main)',
              fontWeight: '600',
              marginTop: '10px',
              border: 'none',
              boxShadow: '0 4px 15px rgba(199, 249, 204, 0.4)'
            }}
          >
            {submitting ? 'Authenticating...' : (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} />
                <span>{isLoginTab ? 'Sign In' : 'Create Account'}</span>
              </span>
            )}
          </button>
        </form>

        {/* Tip block for Presentation Viva */}
        <div style={{
          marginTop: '32px',
          padding: '12px',
          borderRadius: '12px',
          background: 'rgba(255, 255, 255, 0.2)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          textAlign: 'center',
          border: '1px solid var(--glass-border)'
        }}>
          💡 <strong>Tip for Presentation</strong>: The first account created on the server automatically becomes the primary <strong>Chief Environmental Auditor</strong> with dashboard access!
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
