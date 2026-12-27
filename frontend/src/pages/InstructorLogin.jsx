import React, { useState } from 'react';
import { apiFetch } from '../utils/api.js';

export default function InstructorLogin({ login, addToast }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password })
      });

      if (data.role !== 'INSTRUCTOR') {
        throw new Error('Access denied. This login is restricted to instructors.');
      }

      login(data.token, {
        username: data.username,
        email: data.email,
        role: data.role
      });
      window.history.pushState({}, '', '/instructor');
    } catch (err) {
      setError(err.message || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div id="auth-screen">
      <div className="auth-box" style={{ margin: 'auto' }}>
        <div className="auth-logo">
          <img src="/logo.png" alt="Skillora logo" style={{ width: '56px', height: '56px', objectFit: 'contain', marginBottom: '12px' }} />
          <h1>Instructor Portal</h1>
          <p>Teach &amp; Manage Courses on Skillora</p>
        </div>

        {error && <div className="toast-error" style={{ marginBottom: '20px', padding: '10px', borderRadius: '4px' }}>{error}</div>}

        <form onSubmit={handleLogin} style={{ width: '100%' }}>
          <div className="form-group">
            <label className="form-label">Username or Email Address</label>
            <input
              className="form-input"
              type="text"
              placeholder="Enter your username or email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              style={{ paddingRight: '40px' }}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '38px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '16px' }}>
              {showPassword ? '' : ''}
            </button>
          </div>

          <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', margin: '12px 0' }}>
            Don't have an account? Contact your administrator to get set up.
          </p>

          <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: '4px' }}>
            {loading ? 'Signing in…' : 'Sign In as Instructor'}
          </button>
        </form>

        <a href="/" className="text-muted" style={{ display: 'block', marginTop: '24px', textAlign: 'center', fontSize: '13px', textDecoration: 'none' }}>
          ← Back to Homepage
        </a>
      </div>
    </div>
  );
}
