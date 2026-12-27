import React, { useState, useEffect } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Copy, Download, Search, ShieldCheck } from 'lucide-react';
import { apiFetch, API_BASE } from '../utils/api.js';

export default function VerifyCertificate({ navigate, addToast, currentParams }) {
  const [certCode, setCertCode] = useState(currentParams?.code || '');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleVerify = async (codeToVerify) => {
    const queryCode = (codeToVerify || certCode).trim();
    if (!queryCode) {
      return addToast('Please enter a certificate verification code.', 'error');
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const data = await apiFetch(`/student/certificates/verify/${encodeURIComponent(queryCode)}`);
      setCertificate(data);
      addToast('Certificate verified successfully.', 'success');
    } catch (err) {
      setCertificate(null);
      addToast(err.message || 'Invalid or unverified certificate code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentParams?.code) {
      setCertCode(currentParams.code);
      handleVerify(currentParams.code);
    }
  }, [currentParams?.code]);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/verify-certificate?code=${encodeURIComponent(certificate?.certificateCode || certCode)}`;
    navigator.clipboard.writeText(url);
    addToast('Verification link copied to clipboard.', 'success');
  };

  const handleDownloadPdf = () => {
    if (!certificate?.id) return;
    window.open(`${API_BASE}/student/certificates/${certificate.id}/download`, '_blank');
  };

  return (
    <section className="skillora-page-section">
      <div className="skillora-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '640px', marginBottom: '36px' }}>
          <div className="skillora-eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Official Verification Portal</span>
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 'clamp(28px, 3.4vw, 40px)', fontWeight: 800, margin: '0 0 12px', color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Verify Certificate Authenticity
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
            Enter the unique certificate verification code printed on any Skillora certificate to confirm its authenticity.
          </p>
        </div>

        <div style={{
          width: '100%',
          maxWidth: '600px',
          background: '#FFFFFF',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
          padding: '24px',
          boxShadow: 'var(--shadow-card)',
          marginBottom: '28px',
        }}>
          <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. CERT-1002-8492"
              value={certCode}
              onChange={(e) => setCertCode(e.target.value)}
              aria-label="Certificate verification code"
              style={{ flex: 1, minWidth: '220px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}
              required
            />
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ gap: '8px' }}>
              <Search size={16} aria-hidden="true" />
              <span>{loading ? 'Verifying...' : 'Verify Certificate'}</span>
            </button>
          </form>
        </div>

        {certificate && (
          <div style={{
            width: '100%',
            maxWidth: '600px',
            background: '#ECFDF3',
            border: '1px solid rgba(16,185,129,0.35)',
            borderRadius: 'var(--radius-md)',
            padding: '28px',
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: '#067647',
              fontWeight: 700,
              fontSize: '13px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '20px',
            }}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>Verified Credential</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              <div>
                <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Recipient</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>{certificate.studentName || 'Verified Student'}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Course Completed</div>
                <div style={{ fontSize: '17px', fontWeight: 700, color: 'var(--accent-primary)' }}>{certificate.courseTitle}</div>
              </div>
              <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Issue Date</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {certificate.issueDate ? new Date(certificate.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Verified'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Verification Code</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'monospace' }}>{certificate.certificateCode}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button type="button" onClick={handleDownloadPdf} className="btn btn-primary" style={{ flex: 1, minWidth: '180px' }}>
                <Download size={16} aria-hidden="true" />
                <span>Download PDF</span>
              </button>
              <button type="button" onClick={handleCopyLink} className="btn btn-secondary" style={{ flex: 1, minWidth: '160px' }}>
                <Copy size={16} aria-hidden="true" />
                <span>Copy Share Link</span>
              </button>
            </div>
          </div>
        )}

        {!certificate && hasSearched && !loading && (
          <div style={{
            width: '100%',
            maxWidth: '600px',
            background: '#FEF3F2',
            border: '1px solid rgba(217,45,32,0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '24px',
            textAlign: 'center',
          }}>
            <AlertCircle size={32} color="#D92D20" style={{ marginBottom: '8px' }} aria-hidden="true" />
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#D92D20', marginBottom: '4px' }}>
              No Matching Certificate Found
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
              Please check the code and ensure there are no typos.
            </p>
          </div>
        )}

        <div style={{ marginTop: '28px' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => (navigate ? navigate('home') : (window.location.href = '/'))}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </section>
  );
}
