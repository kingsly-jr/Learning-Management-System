import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'categories', label: 'Categories' },
  { id: 'courses', label: 'Courses' },
  { id: 'instructors', label: 'Instructors' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'verify-certificate', label: 'Verify Certificate' },
];

export default function PublicHeader({ currentPage, navigate, onGetStarted }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    setMobileOpen(false);
    navigate(id);
  };

  const handleGetStarted = () => {
    setMobileOpen(false);
    onGetStarted();
  };

  return (
    <header className="skillora-header">
      <div className="skillora-header-inner">
        <button
          type="button"
          className="skillora-brand"
          onClick={() => handleNav('home')}
          aria-label="Skillora Home"
        >
          <img src="/logo.png" alt="Skillora logo" className="skillora-brand-logo" />
          <span className="skillora-brand-name">Skillora</span>
        </button>

        <nav className="skillora-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`skillora-nav-link${currentPage === item.id ? ' active' : ''}`}
              onClick={() => handleNav(item.id)}
              aria-current={currentPage === item.id ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="skillora-header-actions">
          <button type="button" className="btn btn-primary skillora-cta-btn" onClick={handleGetStarted}>
            Get Started
          </button>
          <button
            type="button"
            className="skillora-mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="skillora-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <nav className="skillora-mobile-nav">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`skillora-mobile-link${currentPage === item.id ? ' active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-primary btn-full"
              style={{ marginTop: '12px' }}
              onClick={handleGetStarted}
            >
              Get Started
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
