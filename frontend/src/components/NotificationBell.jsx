import React from 'react';
import { Bell } from 'lucide-react';
import { apiFetch } from '../utils/api.js';

export default function NotificationBell({
  notifications,
  showNotifDropdown,
  setShowNotifDropdown,
  fetchNotifications,
  navigate,
  user,
  addToast,
}) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setShowNotifDropdown((prev) => !prev);
    if (!showNotifDropdown) {
      fetchNotifications();
    }
  };

  const formatTimeAgo = (dateStr) => {
    try {
      const date = new Date(dateStr);
      const seconds = Math.floor((new Date() - date) / 1000);
      if (seconds < 60) return 'Just now';
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return `${minutes}m ago`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      return `${days}d ago`;
    } catch (_) {
      return 'Recently';
    }
  };

  const markAllRead = async (e) => {
    e.stopPropagation();
    try {
      await apiFetch('/notifications/mark-read', { method: 'POST' });
      fetchNotifications();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleNotifClick = async (e, notif) => {
    e.stopPropagation();
    try {
      await apiFetch(`/notifications/${notif.id}/read`, { method: 'POST' });
      setShowNotifDropdown(false);
      fetchNotifications();
      if (notif.courseId) {
        if (user.role === 'ADMIN') {
          navigate('course-detail', { courseId: notif.courseId });
        } else if (user.role === 'INSTRUCTOR') {
          navigate('my-courses');
        } else if (user.role === 'STUDENT' || user.role === 'GRADUATE') {
          navigate('course-detail', { courseId: notif.courseId });
        }
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div
      className="notification-bell-container"
      style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
      onClick={toggleDropdown}
      role="button"
      tabIndex={0}
      aria-label="Notifications"
    >
      <Bell size={20} strokeWidth={1.9} style={{ color: 'var(--text-primary)' }} aria-hidden="true" />
      {unreadCount > 0 && (
        <span
          className="notification-badge"
          id="notification-badge"
          style={{
            position: 'absolute',
            top: '-6px',
            right: '-6px',
            background: '#D92D20',
            color: '#FFFFFF',
            borderRadius: '50%',
            padding: '2px 6px',
            fontSize: '10px',
            fontWeight: 'bold',
            lineHeight: '1',
          }}
        >
          {unreadCount}
        </span>
      )}

      {showNotifDropdown && (
        <div
          className="notification-dropdown"
          id="notification-dropdown"
          style={{
            display: 'block',
            position: 'absolute',
            top: '34px',
            right: 0,
            width: '320px',
            background: '#FFFFFF',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            zIndex: 200,
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--glass-border)', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-primary)' }}>
              Notifications
            </span>
            <button
              type="button"
              onClick={markAllRead}
              style={{ fontSize: '11px', padding: 0, color: 'var(--accent-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
            >
              Mark all as read
            </button>
          </div>
          <div id="notification-items" style={{ maxHeight: '280px', overflowY: 'auto', padding: '6px' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>No notifications</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="notification-item"
                  style={{
                    padding: '10px 12px',
                    borderBottom: '1px solid var(--glass-border)',
                    fontSize: '13px',
                    color: n.isRead ? 'var(--text-muted)' : 'var(--text-primary)',
                    fontWeight: n.isRead ? '400' : '600',
                    background: n.isRead ? 'transparent' : 'rgba(255, 61, 0, 0.04)',
                    cursor: 'pointer',
                    borderRadius: '6px',
                  }}
                  onClick={(e) => handleNotifClick(e, n)}
                >
                  <div style={{ marginBottom: '4px' }}>{n.message}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formatTimeAgo(n.createdAt)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
