import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  GraduationCap,
  Layers,
  Send,
  Users,
} from 'lucide-react';
import { apiFetch } from '../utils/api.js';

export default function AdminDashboardMock({
  stats,
  users,
  courses,
  categories,
  notifications,
  feedbacks,
  navigate,
  addToast,
}) {
  const [notifList, setNotifList] = useState(notifications || []);
  const [feedbackList, setFeedbackList] = useState(feedbacks || []);
  const [replyText, setReplyText] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [inboxTab, setInboxTab] = useState('INSTRUCTOR');
  const [sendingReminders, setSendingReminders] = useState(false);
  const [lastReminderInfo, setLastReminderInfo] = useState(null);

  const handleSendReminders = async () => {
    setSendingReminders(true);
    try {
      const res = await apiFetch('/admin/reminders/send', { method: 'POST' });
      const count = res?.remindersDispatched || 0;
      setLastReminderInfo({
        count,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      addToast(`Dispatched ${count} learning reminder email(s).`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to dispatch reminders.', 'error');
    } finally {
      setSendingReminders(false);
    }
  };

  const markFeedbackRead = async (id) => {
    try {
      await apiFetch(`/feedbacks/${id}/read`, { method: 'POST' });
      setFeedbackList((prev) => prev.map((f) => (f.id === id ? { ...f, isRead: true } : f)));
      addToast('Feedback marked as read.', 'success');
    } catch (err) {
      addToast(err.message || 'Unable to update feedback.', 'error');
    }
  };

  const sendReply = async (id) => {
    const replyContent = (replyText[id] || '').trim();
    if (!replyContent) return addToast('Please enter a reply message.', 'error');
    try {
      await apiFetch(`/feedbacks/${id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ replyContent }),
      });
      setFeedbackList((prev) =>
        prev.map((f) => (f.id === id ? { ...f, isRead: true, adminReply: replyContent } : f))
      );
      setReplyText((prev) => ({ ...prev, [id]: '' }));
      setReplyingTo(null);
      addToast('Reply sent successfully.', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to send reply.', 'error');
    }
  };

  const markNotifRead = async (id) => {
    try {
      await apiFetch(`/notifications/${id}/read`, { method: 'POST' });
      setNotifList((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      addToast(err.message || 'Failed to update notification.', 'error');
    }
  };

  // Data preparation
  const publishedCourses = (courses || []).filter((c) => c.published);
  const draftCourses = (courses || []).filter((c) => !c.published);
  const newestUsers = [...(users || [])].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 5);

  const studentCount = (users || []).filter((u) => u.role === 'STUDENT').length;
  const instructorCount = (users || []).filter((u) => u.role === 'INSTRUCTOR').length;

  const categoryMap = {};
  (courses || []).forEach((c) => {
    const cat = c.categoryName || 'Uncategorized';
    categoryMap[cat] = (categoryMap[cat] || 0) + 1;
  });
  const categoryEntries = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
  const maxCategoryCount = categoryEntries.length > 0 ? categoryEntries[0][1] : 1;

  const fmtCurrency = (v) =>
    `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const kpiCards = [
    {
      label: 'Total Students',
      value: stats?.totalStudents ?? studentCount,
      icon: Users,
      onClick: () => navigate('admin-users', { filterRole: 'STUDENT' }),
    },
    {
      label: 'Instructors',
      value: stats?.totalInstructors ?? instructorCount,
      icon: GraduationCap,
      onClick: () => navigate('admin-users', { filterRole: 'INSTRUCTOR' }),
    },
    {
      label: 'Courses',
      value: stats?.totalCourses ?? (courses || []).length,
      icon: BookOpen,
      onClick: () => navigate('admin-courses'),
    },
    {
      label: 'Categories',
      value: (categories || []).length,
      icon: Layers,
      onClick: () => navigate('admin-cats'),
    },
  ];

  const instructorFeedbacks = feedbackList.filter((f) => f.userRole === 'INSTRUCTOR');
  const studentFeedbacks = feedbackList.filter((f) => f.userRole === 'STUDENT');
  const unreadInstructor = instructorFeedbacks.filter((f) => !f.isRead).length;
  const unreadStudent = studentFeedbacks.filter((f) => !f.isRead).length;
  const unreadNotifs = notifList.filter((n) => !n.isRead).length;

  const activeFeedbacks = inboxTab === 'INSTRUCTOR' ? instructorFeedbacks : studentFeedbacks;

  return (
    <div>
      {/* 1. Key Metrics (4 clean strict-palette cards) */}
      <div className="admin-kpi-grid">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              className="admin-kpi-card"
              onClick={card.onClick}
              style={{ textAlign: 'left', fontFamily: 'inherit' }}
            >
              <div className="admin-kpi-top">
                <span className="admin-kpi-label">{card.label}</span>
                <span className="admin-kpi-icon">
                  <Icon size={17} strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
              <div className="admin-kpi-value">{card.value}</div>
            </button>
          );
        })}
      </div>

      {/* 2. Revenue Summary Strip (strict palette, zero rainbow tints) */}
      <div className="admin-revenue-strip">
        <div className="admin-revenue-cell">
          <span>Total Sales</span>
          <strong>{fmtCurrency(stats?.totalGrossRevenue)}</strong>
        </div>
        <div className="admin-revenue-cell">
          <span>GST (18%)</span>
          <strong>{fmtCurrency(stats?.totalGstCollected)}</strong>
        </div>
        <div className="admin-revenue-cell">
          <span>Net Revenue</span>
          <strong>{fmtCurrency(stats?.totalNetRevenue)}</strong>
        </div>
        <div className="admin-revenue-cell">
          <span>Platform (80%)</span>
          <strong className="accent">{fmtCurrency(stats?.totalAdminEarnings)}</strong>
        </div>
        <div className="admin-revenue-cell">
          <span>Instructors (20%)</span>
          <strong className="success">{fmtCurrency(stats?.totalInstructorEarnings)}</strong>
        </div>
      </div>

      {/* 3. Essential 2-Column Panels */}
      <div className="admin-two-col">
        {/* Newest Members — composite key fixes duplicate React key warning */}
        <div className="admin-panel-card">
          <div className="admin-panel-header">
            <h3>Newest Members</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('admin-users', { filterRole: 'STUDENT' })}
            >
              View All
            </button>
          </div>
          {newestUsers.length === 0 ? (
            <p className="text-muted text-sm">No members found.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {newestUsers.map((u) => (
                <div
                  key={`${u.role}-${u.id}`}
                  onClick={() => navigate('admin-users', { filterRole: u.role })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--glass-border)',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-primary)',
                      fontWeight: 700,
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {(u.username || '?')[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }} className="truncate">
                      {u.username}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }} className="truncate">
                      {u.email}
                    </div>
                  </div>
                  <span className={`role-badge ${(u.role || 'student').toLowerCase()}`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Course & Category Breakdown */}
        <div className="admin-panel-card">
          <div className="admin-panel-header">
            <h3>Course &amp; Category Breakdown</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('admin-courses')}
            >
              Manage
            </button>
          </div>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '18px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            <span>Published: <strong style={{ color: 'var(--text-primary)' }}>{publishedCourses.length}</strong></span>
            <span>Draft / Review: <strong style={{ color: 'var(--text-primary)' }}>{draftCourses.length}</strong></span>
          </div>
          {categoryEntries.length === 0 ? (
            <p className="text-muted text-sm">No courses categorized yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {categoryEntries.map(([cat, count]) => (
                <div key={cat}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '5px' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{cat}</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{count}</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.round((count / maxCategoryCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Learning Reminders Bar */}
      <div className="admin-reminder-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="admin-kpi-icon">
            <Bell size={17} aria-hidden="true" />
          </span>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Student Learning Reminders
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {lastReminderInfo
                ? `Last dispatched ${lastReminderInfo.count} email(s) at ${lastReminderInfo.time}.`
                : 'Daily 10:00 AM schedule emails inactive students with incomplete courses.'}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={handleSendReminders}
          disabled={sendingReminders}
        >
          <Send size={14} aria-hidden="true" />
          <span>{sendingReminders ? 'Sending...' : 'Send Reminders Now'}</span>
        </button>
      </div>

      {/* 5. Tabbed Inbox */}
      <div className="admin-panel-card">
        <div className="admin-panel-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <h3>Inbox &amp; Notifications</h3>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'INSTRUCTOR', label: 'Instructors', count: unreadInstructor },
              { id: 'STUDENT', label: 'Students', count: unreadStudent },
              { id: 'NOTIFICATIONS', label: 'Notifications', count: unreadNotifs },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`btn btn-sm ${inboxTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setInboxTab(tab.id)}
              >
                {tab.label}{tab.count > 0 ? ` (${tab.count})` : ''}
              </button>
            ))}
          </div>
        </div>

        {inboxTab === 'NOTIFICATIONS' ? (
          notifList.length === 0 ? (
            <p className="text-muted text-sm">No notifications available.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {notifList.slice(0, 8).map((n) => (
                <div
                  key={`n-${n.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid var(--glass-border)',
                    background: n.isRead ? 'transparent' : 'var(--bg-secondary)',
                  }}
                >
                  <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{n.message}</div>
                  {!n.isRead && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => markNotifRead(n.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        ) : activeFeedbacks.length === 0 ? (
          <p className="text-muted text-sm">No messages in this inbox.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activeFeedbacks.slice(0, 8).map((f) => (
              <div
                key={`f-${f.id}`}
                style={{
                  padding: '14px',
                  borderRadius: '8px',
                  border: '1px solid var(--glass-border)',
                  background: f.isRead ? 'transparent' : 'var(--bg-secondary)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{f.username}</strong>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {!f.isRead && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => markFeedbackRead(f.id)}>
                        Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setReplyingTo(replyingTo === f.id ? null : f.id)}
                    >
                      Reply
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>{f.content}</p>
                {f.adminReply && (
                  <p style={{ fontSize: '12px', color: 'var(--accent-primary)', marginTop: '8px', marginBottom: 0 }}>
                    Reply: {f.adminReply}
                  </p>
                )}
                {replyingTo === f.id && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Write a reply..."
                      value={replyText[f.id] || ''}
                      onChange={(e) => setReplyText((prev) => ({ ...prev, [f.id]: e.target.value }))}
                      style={{ padding: '8px 12px', fontSize: '13px' }}
                    />
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => sendReply(f.id)}>
                      Send
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
