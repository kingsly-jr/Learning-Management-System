import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api.js';

export default function AdminAnnouncements({ navigate, addToast }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('INSTRUCTORS'); // 'INSTRUCTORS' | 'STUDENTS' | 'ALL'
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    targetAudience: 'INSTRUCTORS'
  });

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/announcements');
      setAnnouncements(data || []);
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      if (addToast) addToast('Please enter both title and content.', 'error');
      return;
    }

    try {
      await apiFetch('/announcements', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      if (addToast) addToast('📢 Announcement broadcasted successfully!', 'success');
      setShowModal(false);
      setForm({ title: '', content: '', targetAudience: activeTab });
      loadAnnouncements();
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await apiFetch(`/announcements/${id}`, { method: 'DELETE' });
      if (addToast) addToast('Announcement removed.', 'info');
      loadAnnouncements();
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
    }
  };

  const filtered = announcements.filter(a => {
    if (activeTab === 'ALL') return true;
    return a.targetAudience === activeTab || a.targetAudience === 'ALL';
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '40px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <button 
            onClick={() => navigate('dashboard')} 
            className="btn btn-secondary btn-sm" 
            style={{ marginBottom: '12px' }}
          >
            ← Back to Dashboard
          </button>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>📢 Broadcast Announcements</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Send platform-wide notices to Instructors and Students.
          </p>
        </div>

        <button 
          className="btn btn-primary"
          onClick={() => {
            setForm({ title: '', content: '', targetAudience: activeTab });
            setShowModal(true);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
        >
          ➕ Post Announcement
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
        <button
          className={`btn ${activeTab === 'INSTRUCTORS' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('INSTRUCTORS')}
          style={{ borderRadius: '20px', padding: '8px 20px', fontSize: '14px' }}
        >
          👨‍🏫 Instructor Announcements ({announcements.filter(a => a.targetAudience === 'INSTRUCTORS' || a.targetAudience === 'ALL').length})
        </button>

        <button
          className={`btn ${activeTab === 'STUDENTS' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('STUDENTS')}
          style={{ borderRadius: '20px', padding: '8px 20px', fontSize: '14px' }}
        >
          🎓 Student Announcements ({announcements.filter(a => a.targetAudience === 'STUDENTS' || a.targetAudience === 'ALL').length})
        </button>

        <button
          className={`btn ${activeTab === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('ALL')}
          style={{ borderRadius: '20px', padding: '8px 20px', fontSize: '14px' }}
        >
          🌐 All Broadcasts ({announcements.length})
        </button>
      </div>

      {/* List Feed */}
      {loading ? (
        <div className="loading-overlay" style={{ height: '200px' }}><div className="spinner"></div></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state" style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', padding: '40px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
          <h3>No Announcements Found</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            There are no announcements for {activeTab === 'INSTRUCTORS' ? 'Instructors' : activeTab === 'STUDENTS' ? 'Students' : 'any target group'}.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
          {filtered.map(a => (
            <div 
              key={a.id} 
              style={{
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
                border: '1px solid var(--glass-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span 
                    style={{
                      background: a.targetAudience === 'INSTRUCTORS' ? 'rgba(99, 102, 241, 0.15)' : a.targetAudience === 'STUDENTS' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                      color: a.targetAudience === 'INSTRUCTORS' ? '#FF3D00' : a.targetAudience === 'STUDENTS' ? '#22c55e' : '#eab308',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      textTransform: 'uppercase'
                    }}
                  >
                    {a.targetAudience === 'INSTRUCTORS' ? '👨‍🏫 Instructors' : a.targetAudience === 'STUDENTS' ? '🎓 Students' : '🌐 All Users'}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                    {new Date(a.createdAt).toLocaleString()}
                  </span>
                </div>

                <button 
                  onClick={() => handleDelete(a.id)}
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#D92D20',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                >
                  🗑️ Delete
                </button>
              </div>

              <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: '4px 0' }}>{a.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{a.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Creating Announcement */}
      {showModal && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowModal(false)}
        >
          <div 
            onClick={e => e.stopPropagation()} 
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-lg)',
              padding: '32px',
              width: '100%',
              maxWidth: '540px',
              boxShadow: 'var(--shadow-card), 0 0 60px rgba(0,0,0,0.9)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              animation: 'slideUp 0.25s ease'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 'bold', margin: 0, color: 'var(--text-primary)' }}>📢 Post New Announcement</h2>
              <button 
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Target Audience</label>
                <select
                  className="form-input"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  value={form.targetAudience}
                  onChange={e => setForm({ ...form, targetAudience: e.target.value })}
                >
                  <option value="INSTRUCTORS" style={{ background: '#FFFFFF', color: '#15191E' }}>👨‍🏫 Instructors Only</option>
                  <option value="STUDENTS" style={{ background: '#FFFFFF', color: '#15191E' }}>🎓 Students Only</option>
                  <option value="ALL" style={{ background: '#FFFFFF', color: '#15191E' }}>🌐 All Users (Instructors & Students)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Announcement Title</label>
                <input
                  type="text"
                  className="form-input"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  placeholder="e.g. Monthly Payout Update or Platform Maintenance"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Content / Message</label>
                <textarea
                  className="form-input"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                  rows="5"
                  placeholder="Write your announcement details here..."
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)} style={{ padding: '10px 20px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px' }}>📢 Broadcast Now</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
