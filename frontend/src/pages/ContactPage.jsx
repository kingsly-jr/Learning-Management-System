import React, { useState } from 'react';
import { CheckCircle2, Globe, Mail, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) next.subject = 'Please enter a subject.';
    if (form.message.trim().length < 10) next.message = 'Message must be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <section className="skillora-page-section">
      <div className="skillora-container">
        <div className="skillora-page-header">
          <span className="skillora-eyebrow">Get in Touch</span>
          <h1>Contact Us</h1>
          <p>Questions about courses, certificates, or teaching on Skillora? Send us a message.</p>
        </div>

        <div className="skillora-contact-grid">
          <div className="skillora-contact-info">
            <div className="skillora-benefit-card">
              <div className="skillora-benefit-icon"><Mail size={20} aria-hidden="true" /></div>
              <h3>Email Support</h3>
              <p>support@skillora.edu</p>
            </div>
            <div className="skillora-benefit-card">
              <div className="skillora-benefit-icon"><MessageSquare size={20} aria-hidden="true" /></div>
              <h3>Response Window</h3>
              <p>Our team typically responds within 1–2 business days.</p>
            </div>
            <div className="skillora-benefit-card">
              <div className="skillora-benefit-icon"><Globe size={20} aria-hidden="true" /></div>
              <h3>Online Platform</h3>
              <p>Accessible worldwide for students, instructors, and institutions.</p>
            </div>
          </div>

          <div className="skillora-contact-form-card">
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '32px 16px' }}>
                <CheckCircle2 size={44} color="var(--accent-green)" style={{ marginBottom: '12px' }} />
                <h3>Message Received</h3>
                <p style={{ color: 'var(--text-secondary)', margin: '10px 0 24px' }}>
                  Thank you for contacting Skillora. We have recorded your inquiry for follow-up.
                </p>
                <button type="button" className="btn btn-secondary" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-name">Full Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                  />
                  {errors.name && <span className="skillora-field-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-email">Email Address</label>
                  <input
                    id="contact-email"
                    type="email"
                    className="form-input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                  {errors.email && <span className="skillora-field-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    type="text"
                    className="form-input"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="How can we help?"
                  />
                  {errors.subject && <span className="skillora-field-error">{errors.subject}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    className="form-input"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Write your message here..."
                  />
                  {errors.message && <span className="skillora-field-error">{errors.message}</span>}
                </div>

                <button type="submit" className="btn btn-primary btn-full">
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
