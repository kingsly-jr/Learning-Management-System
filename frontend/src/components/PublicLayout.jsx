import React from 'react';
import PublicHeader from './PublicHeader.jsx';
import PublicFooter from './PublicFooter.jsx';

export default function PublicLayout({ currentPage, navigate, onGetStarted, children }) {
  return (
    <div className="public-shell">
      <PublicHeader currentPage={currentPage} navigate={navigate} onGetStarted={onGetStarted} />
      <main className="public-main">{children}</main>
      <PublicFooter navigate={navigate} />
    </div>
  );
}
