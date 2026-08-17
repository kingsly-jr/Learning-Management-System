import React, { useState, useEffect } from 'react';
import { apiFetch, API_BASE } from '../utils/api.js';

export default function VerifyCertificate({ navigate, addToast, currentParams }) {
  const [certCode, setCertCode] = useState(currentParams?.code || '');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleVerify = async (codeToVerify) => {
    const queryCode = (codeToVerify || certCode).trim();
    if (!queryCode) {
      return addToast('Please enter a certificate verification code', 'error');
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const data = await apiFetch(`/student/certificates/verify/${encodeURIComponent(queryCode)}`);
      setCertificate(data);
      addToast('Certificate verified successfully!', 'success');
    } catch (err) {
      setCertificate(null);
      addToast(err.message || 'Invalid or unverified certificate code', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentParams?.code) {
      setCertCode(currentParams.code);
      handleVerify(currentParams.code);
    }
  }, [currentParams]);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/?page=verify-certificate&code=${encodeURIComponent(certificate?.certificateCode || certCode)}`;
    navigator.clipboard.writeText(url);
    addToast('Verification link copied to clipboard!', 'success');
  };

  const handleDownloadPdf = () => {
    if (!certificate?.id) return;
    window.open(`${API_BASE}/student/certificates/${certificate.id}/download`, '_blank');
  };

  return (
    <div style={{ minHeight: '85vh', background: 'var(--bg-color)', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      
      {/* Top Header */}
      <div style={{ textAlign: 'center', maxWidth: '640px', marginBottom: '36px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '20px',
          background: 'rgba(59,130,246,0.12)',
          border: '1px solid rgba(59,130,246,0.25)',
          color: '#60a5fa',
          fontSize: '13px',
          fontWeight: '600',
          marginBottom: '16px'
        }}>
          <span>🛡️</span> Official Verification Portal
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: '900', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
          Verify Certificate Authenticity
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
          Enter the unique 16-character certificate verification code printed on any LearnSphere LMS certificate to verify student credentials.
        </p>
      </div>

      {/* Verification Search Bar */}
      <div style={{
        width: '100%',
        maxWidth: '580px',
        background: 'var(--bg-card)',
        border: '1px solid var(--glass-border)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.24)',
        marginBottom: '32px'
      }}>
        <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. CERT-1002-8492 or 1002"
            value={certCode}
            onChange={(e) => setCertCode(e.target.value)}
            style={{ flex: 1, minWidth: '220px', padding: '12px 16px', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '700',
              background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
              border: 'none',
              boxShadow: '0 4px 14px rgba(59,130,246,0.35)'
            }}
          >
            {loading ? 'Verifying...' : 'Verify Now 🔍'}
          </button>
        </form>
      </div>

      {/* Verification Result Card */}
      {certificate && (
        <div style={{
          width: '100%',
          maxWidth: '580px',
          background: 'linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(59,130,246,0.04) 100%)',
          border: '1px solid rgba(34,197,94,0.35)',
          borderRadius: '20px',
          padding: '32px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 12px 40px rgba(34,197,94,0.12)'
        }}>
          {/* Official Seal Banner */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 16px',
            borderRadius: '12px',
            background: 'rgba(34,197,94,0.15)',
            border: '1px solid rgba(34,197,94,0.3)',
            color: '#4ade80',
            fontWeight: '800',
            fontSize: '13px',
            width: 'fit-content',
            marginBottom: '20px'
          }}>
            <span>✅</span> OFFICIAL &amp; VERIFIED CREDENTIAL
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
            <div>
              <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.5px' }}>
                Recipient / Student Name
              </div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '2px' }}>
                {certificate.studentName || 'Verified Student'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.5px' }}>
                Course Completed
              </div>
              <div style={{ fontSize: '17px', fontWeight: '700', color: '#60a5fa', marginTop: '2px' }}>
                {certificate.courseTitle}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.5px' }}>
                  Issue Date
                </div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>
                  {certificate.issueDate ? new Date(certificate.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Verified'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.5px' }}>
                  Verification Code
                </div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#f59e0b', marginTop: '2px', fontFamily: 'monospace' }}>
                  {certificate.certificateCode}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={handleDownloadPdf}
              className="btn btn-primary"
              style={{ flex: 1, minWidth: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <span>📥</span> Download PDF Certificate
            </button>
            <button
              onClick={handleCopyLink}
              className="btn btn-secondary"
              style={{ flex: 1, minWidth: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <span>🔗</span> Copy Share Link
            </button>
          </div>
        </div>
      )}

      {/* Invalid Search State */}
      {!certificate && hasSearched && !loading && (
        <div style={{
          width: '100%',
          maxWidth: '580px',
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.25)',
          borderRadius: '16px',
          padding: '24px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>❌</div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: '#ef4444', marginBottom: '4px' }}>
            No Matching Certificate Found
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            Please verify the code entered and ensure there are no typos. Verification codes are case-insensitive.
          </p>
        </div>
      )}

      {/* Back Button */}
      <div style={{ marginTop: '36px' }}>
        <button
          onClick={() => navigate ? navigate('home') : window.location.href = '/'}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}
        >
          ← Back to LearnSphere Home
        </button>
      </div>
    </div>
  );
}
