import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import StudentRegistrationForm from './StudentRegistrationForm.jsx';

export default function AuthModal({ isOpen, initialTab = 'login', onClose, login, addToast }) {
  const [tab, setTab] = useState(initialTab);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      onClose();
      login(data.token, {
        id: data.id,
        username: data.username,
        email: data.email,
        role: data.role,
        thumbnailUrl: data.thumbnailUrl,
      });
    } catch (err) {
      addToast(err.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (payload) => {
    setLoading(true);
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      addToast('Account created successfully. Please sign in.', 'success');
      setTab('login');
      setUsername(payload.username || payload.email || '');
    } catch (err) {
      addToast(err.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail }),
      });
      setResetSent(true);
      addToast('Password reset link sent if account exists.', 'success');
    } catch (err) {
      addToast(err.message || 'Unable to process request.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modal open" onClick={onClose} role="dialog" aria-modal="true" aria-label="Authentication">
      <div className="auth-box-split skillora-auth-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div className="auth-split-left" style={{ maxHeight: '88vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <img src="/logo.png" alt="Skillora logo" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
            <strong style={{ fontSize: '18px', color: 'var(--text-primary)' }}>Skillora</strong>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              className={`auth-tab${tab === 'login' ? ' active' : ''}`}
              onClick={() => { setTab('login'); setForgotMode(false); setResetSent(false); }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              className={`auth-tab${tab === 'register' ? ' active' : ''}`}
              onClick={() => { setTab('register'); setForgotMode(false); }}
            >
              Create Account
            </button>
          </div>

          {tab === 'login' ? (
            forgotMode ? (
              <form onSubmit={handleForgot}>
                <h3 style={{ marginBottom: '8px', color: 'var(--text-primary)' }}>Reset Password</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                  Enter your account email and we will send password reset instructions.
                </p>
                {resetSent ? (
                  <p style={{ color: 'var(--accent-green)', fontSize: '14px', marginBottom: '16px' }}>
                    Check your inbox for reset instructions.
                  </p>
                ) : (
                  <div className="form-group">
                    <label className="form-label" htmlFor="auth-forgot-email">Email</label>
                    <input
                      id="auth-forgot-email"
                      type="email"
                      required
                      className="form-input"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                )}
                {!resetSent && (
                  <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                    {loading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  style={{ marginTop: '10px' }}
                  onClick={() => { setForgotMode(false); setResetSent(false); }}
                >
                  Back to Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-username">Username or Email</label>
                  <input
                    id="auth-username"
                    type="text"
                    required
                    className="form-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username or email"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-password">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="auth-password"
                      type={showPw ? 'text' : 'password'}
                      required
                      className="form-input"
                      style={{ paddingRight: '44px' }}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((p) => !p)}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                      }}
                    >
                      {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div style={{ textAlign: 'right', marginBottom: '18px' }}>
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '13px', cursor: 'pointer' }}
                  >
                    Forgot password?
                  </button>
                </div>
                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )
          ) : (
            <StudentRegistrationForm
              onSubmit={handleRegister}
              loading={loading}
              onCancel={onClose}
              onGoToLogin={() => setTab('login')}
            />
          )}
        </div>

        <div className="auth-split-right skillora-auth-side">
          <div style={{ textAlign: 'center', maxWidth: '300px' }}>
            <img
              src="/logo.png"
              alt="Skillora"
              style={{ width: '72px', height: '72px', objectFit: 'contain', marginBottom: '20px' }}
            />
            <h3 style={{ fontSize: '22px', color: 'var(--text-primary)', marginBottom: '10px', letterSpacing: '-0.02em' }}>
              Learn Today. Lead Tomorrow.
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Join Skillora to learn from industry instructors, track real progress, and earn verifiable certificates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
