import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  CreditCard,
  GraduationCap,
  Home,
  LogOut,
  Megaphone,
  ShoppingBag,
  Tag,
  Users,
} from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function Sidebar({ user, currentPage, currentParams, navigate, logout }) {
  const { username, role } = user;
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);

  useEffect(() => {
    apiFetch('/users/profile')
      .then((data) => {
        if (data && data.thumbnailUrl) {
          setAvatarUrl(data.thumbnailUrl);
        }
      })
      .catch(() => {});
  }, [role]);

  const getNavLinks = () => {
    const common = [
      {
        label: 'General',
        items: [{ id: 'dashboard', icon: Home, text: 'Dashboard' }],
      },
    ];

    if (role === 'ADMIN') {
      return [
        ...common,
        {
          label: 'Administration',
          items: [
            { id: 'admin-users', icon: Users, text: 'Students' },
            { id: 'admin-instructors', icon: GraduationCap, text: 'Instructors' },
            { id: 'admin-courses', icon: BookOpen, text: 'All Courses' },
            { id: 'admin-cats', icon: Tag, text: 'Categories' },
            { id: 'admin-payments', icon: CreditCard, text: 'Payments' },
            { id: 'admin-announcements', icon: Megaphone, text: 'Announcements' },
          ],
        },
      ];
    }

    if (role === 'INSTRUCTOR') {
      return [
        ...common,
        {
          label: 'Teaching',
          items: [
            { id: 'my-courses', icon: BookOpen, text: 'My Courses' },
            { id: 'instructor-students', icon: Users, text: 'Students' },
          ],
        },
      ];
    }

    return [
      ...common,
      {
        label: 'Learning',
        items: [
          { id: 'catalog', icon: ShoppingBag, text: 'Course Catalog' },
          { id: 'my-learning', icon: BookOpen, text: 'My Learning' },
          { id: 'certificates', icon: Award, text: 'Certificates' },
        ],
      },
    ];
  };

  const handleNavClick = (itemId) => {
    if (itemId === 'admin-users') {
      navigate('admin-users', { filterRole: 'STUDENT' });
    } else if (itemId === 'admin-instructors') {
      navigate('admin-users', { filterRole: 'INSTRUCTOR' });
    } else {
      navigate(itemId);
    }
  };

  return (
    <nav className="sidebar" id="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <img
            src="/logo.png"
            alt="Skillora logo"
            style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '8px', flexShrink: 0 }}
          />
          <h2>Skillora</h2>
        </div>
      </div>

      <div
        className={`sidebar-user ${role === 'STUDENT' ? 'cursor-pointer' : ''}`}
        id="sidebar-user"
        onClick={() => { if (role === 'STUDENT') navigate('student-profile'); }}
        style={role === 'STUDENT' ? { cursor: 'pointer', transition: 'background-color 0.2s' } : {}}
        onMouseEnter={(e) => { if (role === 'STUDENT') e.currentTarget.style.backgroundColor = 'rgba(235, 235, 241, 0.6)'; }}
        onMouseLeave={(e) => { if (role === 'STUDENT') e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <div className="flex items-center gap-3">
          <div className="user-avatar" id="user-avatar" style={{ overflow: 'hidden' }}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              username[0].toUpperCase()
            )}
          </div>
          <div className="user-info">
            <div className="name truncate" id="sidebar-username">{username}</div>
            <span className={`role-badge ${role.toLowerCase()}`} id="sidebar-role-badge">{role}</span>
          </div>
        </div>
      </div>

      <div className="sidebar-nav" id="sidebar-nav">
        {getNavLinks().map((section, idx) => (
          <React.Fragment key={idx}>
            <div className="nav-section-label">{section.label}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                (currentPage !== 'admin-users' && currentPage === item.id) ||
                (currentPage === 'admin-users' && item.id === 'admin-users' && currentParams?.filterRole !== 'INSTRUCTOR') ||
                (currentPage === 'admin-users' && item.id === 'admin-instructors' && currentParams?.filterRole === 'INSTRUCTOR');
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <span className="nav-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
                    <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <span>{item.text}</span>
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      <div className="sidebar-footer">
        <button className="btn btn-secondary btn-full btn-sm" onClick={() => setShowLogoutConfirm(true)} id="logout-btn">
          <LogOut size={15} aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {showLogoutConfirm && (
        <div className="modal-overlay open" onClick={() => setShowLogoutConfirm(false)} style={{ zIndex: 1000 }}>
          <div className="modal" style={{ width: '400px', textAlign: 'center', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '22px', fontWeight: 'bold', margin: '0 0 12px 0', color: 'var(--text-primary)' }}>Sign Out</h3>
            <div style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '15px' }}>
              Are you sure you want to sign out of Skillora?
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setShowLogoutConfirm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => { setShowLogoutConfirm(false); logout(); }}>Yes, Sign Out</button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
