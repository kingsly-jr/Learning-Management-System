import React from 'react';
import { Mail, ShieldCheck, Globe } from 'lucide-react';

export default function PublicFooter({ navigate }) {
  return (
    <footer className="skillora-footer">
      <div className="skillora-footer-inner">
        <div className="skillora-footer-grid">
          <div className="skillora-footer-brand">
            <button
              type="button"
              className="skillora-brand"
              onClick={() => navigate('home')}
              aria-label="Skillora Home"
            >
              <img src="/logo.png" alt="Skillora logo" className="skillora-brand-logo" />
              <span className="skillora-brand-name">Skillora</span>
            </button>
            <p className="skillora-footer-desc">
              Learn Today. Lead Tomorrow. Master Java, Spring Boot, Web Development, AI, Cloud Computing, and SQL with expert-led courses.
            </p>
          </div>

          <div>
            <h4 className="skillora-footer-heading">Platform</h4>
            <ul className="skillora-footer-list">
              <li><button type="button" onClick={() => navigate('home')}>Home</button></li>
              <li><button type="button" onClick={() => navigate('categories')}>Categories</button></li>
              <li><button type="button" onClick={() => navigate('courses')}>Courses</button></li>
              <li><button type="button" onClick={() => navigate('instructors')}>Instructors</button></li>
            </ul>
          </div>

          <div>
            <h4 className="skillora-footer-heading">Company</h4>
            <ul className="skillora-footer-list">
              <li><button type="button" onClick={() => navigate('about')}>About Us</button></li>
              <li><button type="button" onClick={() => navigate('contact')}>Contact</button></li>
              <li>
                <button type="button" onClick={() => navigate('verify-certificate')}>
                  Verify Certificate
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="skillora-footer-heading">Support</h4>
            <ul className="skillora-footer-list skillora-footer-meta">
              <li><Mail size={15} aria-hidden="true" /> support@skillora.edu</li>
              <li><ShieldCheck size={15} aria-hidden="true" /> Verified Certificates</li>
              <li><Globe size={15} aria-hidden="true" /> Online Learning Worldwide</li>
            </ul>
          </div>
        </div>

        <div className="skillora-footer-bottom">
          <span>© 2026 Skillora. All rights reserved.</span>
          <button
            type="button"
            className="skillora-footer-verify-link"
            onClick={() => navigate('verify-certificate')}
          >
            Certificate Verification
          </button>
        </div>
      </div>
    </footer>
  );
}
