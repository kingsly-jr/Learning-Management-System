import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Compass, ShieldCheck, Target, Users } from 'lucide-react';
import { apiFetch } from '../utils/api.js';

export default function AboutPage({ navigate, onGetStarted }) {
  const [stats, setStats] = useState({ courses: 0, categories: 0, instructors: 0 });

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/courses/public'),
      apiFetch('/categories'),
      apiFetch('/users/public/instructors'),
    ]).then(([c, cat, i]) => {
      setStats({
        courses: c.status === 'fulfilled' && Array.isArray(c.value) ? c.value.length : 0,
        categories: cat.status === 'fulfilled' && Array.isArray(cat.value) ? cat.value.length : 0,
        instructors: i.status === 'fulfilled' && Array.isArray(i.value) ? i.value.length : 0,
      });
    });
  }, []);

  return (
    <section className="skillora-page-section">
      <div className="skillora-container">
        <div className="skillora-page-header">
          <span className="skillora-eyebrow">About Skillora</span>
          <h1>Learn Today. Lead Tomorrow.</h1>
          <p>
            Skillora is a modern Learning Management System designed to connect ambitious learners with expert instructors through structured, career-focused courses.
          </p>
        </div>

        <div className="skillora-grid-3" style={{ marginBottom: '48px' }}>
          <div className="skillora-benefit-card">
            <div className="skillora-benefit-icon"><Target size={20} aria-hidden="true" /></div>
            <h3>Our Mission</h3>
            <p>Make high-quality technical education practical, accessible, and directly aligned with real-world roles.</p>
          </div>
          <div className="skillora-benefit-card">
            <div className="skillora-benefit-icon"><Compass size={20} aria-hidden="true" /></div>
            <h3>Our Vision</h3>
            <p>Build a trusted global platform where learners continuously grow, verify their skills, and lead with confidence.</p>
          </div>
          <div className="skillora-benefit-card">
            <div className="skillora-benefit-icon"><ShieldCheck size={20} aria-hidden="true" /></div>
            <h3>Commitment to Quality</h3>
            <p>Every course follows a structured review workflow with lessons, assessments, and verifiable completion credentials.</p>
          </div>
        </div>

        <div className="skillora-stats-band">
          <div>
            <BookOpen size={22} aria-hidden="true" />
            <strong>{stats.courses}</strong>
            <span>Published Courses</span>
          </div>
          <div>
            <Award size={22} aria-hidden="true" />
            <strong>{stats.categories}</strong>
            <span>Learning Categories</span>
          </div>
          <div>
            <Users size={22} aria-hidden="true" />
            <strong>{stats.instructors}</strong>
            <span>Active Instructors</span>
          </div>
        </div>

        <div className="skillora-final-cta" style={{ marginTop: '48px' }}>
          <h2>Start Building Your Future with Skillora</h2>
          <p>Explore our catalog or reach out to our team with any questions.</p>
          <div className="skillora-hero-actions" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={onGetStarted}>Get Started</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('courses')}>Browse Courses</button>
          </div>
        </div>
      </div>
    </section>
  );
}
