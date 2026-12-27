import React, { useState, useEffect } from 'react';
import { API_BASE } from '../utils/api.js';

export default function StudentRegistrationForm({ onSubmit, loading, onCancel, onGoToLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phoneNumber: '',
    dateOfBirth: '',
    gender: '',
    highestQualification: '',
    college: '',
    course: '',
    department: '',
    thumbnailUrl: '',
    bio: '',
    preferredLanguage: 'English',
    areasOfInterest: '',
    agreedToTerms: false,
    agreedToPrivacy: false
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  // null | 'terms' | 'privacy'
  const [activeModal, setActiveModal] = useState(null);

  // Auto-check the corresponding checkbox when student accepts inside modal
  const handleAcceptModal = (type) => {
    const field = type === 'terms' ? 'agreedToTerms' : 'agreedToPrivacy';
    setFormData(prev => ({ ...prev, [field]: true }));
    setActiveModal(null);
  };

  // Validate single field
  const validateField = (name, value, currentFormData = formData) => {
    let error = '';
    const trimmed = typeof value === 'string' ? value.trim() : value;
    
    switch (name) {
      case 'fullName':
        if (!trimmed) error = 'Full Name is required.';
        else if (trimmed.length < 3 || trimmed.length > 100) error = 'Full Name must be between 3 and 100 characters.';
        else if (/\s{2,}/.test(trimmed)) error = 'Multiple consecutive spaces are not allowed.';
        else if (!/^[A-Za-z\s\-']+$/.test(trimmed)) error = 'Only letters, spaces, hyphens, and apostrophes are allowed.';
        break;
      case 'username':
        if (!trimmed) error = 'Username is required.';
        else if (trimmed.length < 4 || trimmed.length > 30) error = 'Username must be between 4 and 30 characters.';
        else if (/\s/.test(trimmed)) error = 'Username cannot contain spaces.';
        else if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) error = 'Only letters, numbers, and underscores are allowed.';
        break;
      case 'email':
        if (!trimmed) error = 'Email is required.';
        else if (trimmed.length > 255) error = 'Maximum 255 characters allowed.';
        else if (!/^[A-Za-z0-9._%+-]+@gmail\.com$/.test(trimmed)) error = 'Please enter a valid @gmail.com address.';
        break;
      case 'phoneNumber':
        if (!trimmed) error = 'Phone Number is required.';
        else if (!/^\d{10}$/.test(trimmed)) error = 'Phone number must be exactly 10 digits.';
        break;
      case 'password':
        if (!trimmed) error = 'Password is required.';
        else if (trimmed.length < 8 || trimmed.length > 64) error = 'Password must be between 8 and 64 characters.';
        else if (/\s/.test(trimmed)) error = 'Password cannot contain spaces.';
        else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(trimmed)) error = 'Must contain uppercase, lowercase, number, and one of @$!%*?&.';
        else if (!/^[a-zA-Z0-9@$!%*?&]+$/.test(trimmed)) error = 'Password contains invalid special characters.';
        break;
      case 'confirmPassword':
        if (!trimmed) error = 'Confirm Password is required.';
        else if (trimmed !== currentFormData.password) error = 'Passwords do not match.';
        break;
      case 'college':
        if (trimmed && (trimmed.length < 2 || trimmed.length > 150)) error = 'Must be between 2 and 150 characters.';
        else if (trimmed && !/^[A-Za-z\s,.\-'()]+$/.test(trimmed)) error = 'Only letters and basic punctuation allowed.';
        break;
      case 'course':
        if (trimmed && trimmed.length > 100) error = 'Maximum 100 characters allowed.';
        else if (trimmed && !/^[A-Za-z\s\-]+$/.test(trimmed)) error = 'Only letters, spaces, and hyphens allowed.';
        break;
      case 'department':
        if (trimmed && trimmed.length > 100) error = 'Maximum 100 characters allowed.';
        else if (trimmed && !/^[A-Za-z\s\-]+$/.test(trimmed)) error = 'Only letters, spaces, and hyphens allowed.';
        break;
      case 'thumbnailUrl':
        if (trimmed && !/^https:\/\//.test(trimmed)) error = 'URL must start with https://';
        break;
      case 'bio':
        if (trimmed && trimmed.length > 300) error = 'Maximum 300 characters allowed.';
        else if (trimmed && /[<>]/.test(trimmed)) error = 'HTML tags are not allowed.';
        break;
      case 'dateOfBirth':
        if (trimmed) {
          const dob = new Date(trimmed);
          const today = new Date();
          let age = today.getFullYear() - dob.getFullYear();
          const m = today.getMonth() - dob.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
              age--;
          }
          if (dob > today) error = 'Future dates are not allowed.';
          else if (age < 13) error = 'Minimum age is 13 years.';
        }
        break;
    }
    return error;
  };

  const validateAll = (data) => {
    const newErrors = {};
    let isValid = true;
    
    // Check required fields
    ['fullName', 'username', 'email', 'phoneNumber', 'password', 'confirmPassword'].forEach(field => {
      const err = validateField(field, data[field], data);
      if (err) {
        newErrors[field] = err;
        isValid = false;
      }
    });

    // Check agreements
    if (!data.agreedToTerms) isValid = false;
    if (!data.agreedToPrivacy) isValid = false;

    setErrors(newErrors);
    setIsFormValid(isValid);
    return isValid;
  };

  useEffect(() => {
    validateAll(formData);
  }, [formData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (['college', 'course', 'department'].includes(name) && /\d/.test(value)) {
      return; // Do not accept numbers for these fields
    }

    const finalValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => {
      const newData = { ...prev, [name]: finalValue };
      const fieldError = validateField(name, finalValue, newData);
      setErrors(errs => ({ ...errs, [name]: fieldError }));
      return newData;
    });
  };

  const handleBlur = (e) => {
    const { name, value, type } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    if (type === 'text' || type === 'email' || type === 'password' || type === 'textarea') {
      const trimmed = value.trim();
      setFormData(prev => ({ ...prev, [name]: trimmed }));
    }
  };

  const handleFileUpload = async (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit.");
      return;
    }

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert("Only JPG, JPEG, PNG, and WEBP formats are allowed.");
      return;
    }

    const formDataObj = new FormData();
    formDataObj.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/files/upload`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: formDataObj
      });
      if (!response.ok) throw new Error('File upload failed');
      const data = await response.json();
      
      setFormData(prev => ({
        ...prev,
        [fieldName]: data.url
      }));
      alert('File uploaded successfully');
    } catch (err) {
      alert(err.message);
    }
  };

  const getPasswordStrength = () => {
    const pw = formData.password;
    if (!pw) return null;
    let strength = 0;
    if (pw.length >= 8) strength++;
    if (/(?=.*[a-z])(?=.*[A-Z])/.test(pw)) strength++;
    if (/\d/.test(pw)) strength++;
    if (/[@$!%*?&]/.test(pw)) strength++;

    if (strength <= 2) return { text: 'Weak', color: '#D92D20' };
    if (strength === 3) return { text: 'Medium', color: '#eab308' };
    return { text: 'Strong', color: '#22c55e' };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mark all as touched
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);

    if (validateAll(formData)) {
      onSubmit(formData);
    }
  };

  const pwStrength = getPasswordStrength();

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto', padding: '30px' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Personal Information */}
        <section>
          <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>Personal Information</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Full Name <span style={{color: '#D92D20'}}>*</span></label>
              <input type="text" className={`form-input ${touched.fullName && errors.fullName ? 'is-invalid' : ''}`} style={touched.fullName && errors.fullName ? { borderColor: '#D92D20' } : {}} name="fullName" value={formData.fullName} onChange={handleChange} onBlur={handleBlur} required />
              {touched.fullName && errors.fullName && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.fullName}</div>}
            </div>
            <div className="form-group">
              <label>Username <span style={{color: '#D92D20'}}>*</span></label>
              <input type="text" className={`form-input ${touched.username && errors.username ? 'is-invalid' : ''}`} style={touched.username && errors.username ? { borderColor: '#D92D20' } : {}} name="username" value={formData.username} onChange={handleChange} onBlur={handleBlur} required minLength="3" />
              {touched.username && errors.username && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.username}</div>}
            </div>
            <div className="form-group">
              <label>Email Address <span style={{color: '#D92D20'}}>*</span></label>
              <input type="email" className={`form-input ${touched.email && errors.email ? 'is-invalid' : ''}`} style={touched.email && errors.email ? { borderColor: '#D92D20' } : {}} name="email" value={formData.email} onChange={handleChange} onBlur={handleBlur} required />
              {touched.email && errors.email && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.email}</div>}
            </div>
            <div className="form-group">
              <label>Phone Number <span style={{color: '#D92D20'}}>*</span></label>
              <input type="text" className={`form-input ${touched.phoneNumber && errors.phoneNumber ? 'is-invalid' : ''}`} style={touched.phoneNumber && errors.phoneNumber ? { borderColor: '#D92D20' } : {}} name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} onBlur={handleBlur} required />
              {touched.phoneNumber && errors.phoneNumber && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.phoneNumber}</div>}
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input type="date" className={`form-input ${touched.dateOfBirth && errors.dateOfBirth ? 'is-invalid' : ''}`} style={touched.dateOfBirth && errors.dateOfBirth ? { borderColor: '#D92D20' } : {}} name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} onBlur={handleBlur} />
              {touched.dateOfBirth && errors.dateOfBirth && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.dateOfBirth}</div>}
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select className="form-input" name="gender" value={formData.gender} onChange={handleChange} onBlur={handleBlur}>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>
        </section>

        {/* Account Information */}
        <section>
          <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>Account Information</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Password <span style={{color: '#D92D20'}}>*</span></label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} className={`form-input ${touched.password && errors.password ? 'is-invalid' : ''}`} style={{ width: '100%', paddingRight: '40px', ...(touched.password && errors.password ? { borderColor: '#D92D20' } : {}) }} name="password" value={formData.password} onChange={handleChange} onBlur={handleBlur} required minLength="6" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: 'var(--text-muted)' }}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {pwStrength && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                   <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Strength:</span>
                   <span style={{ fontSize: '12px', fontWeight: 'bold', color: pwStrength.color }}>{pwStrength.text}</span>
                </div>
              )}
              {touched.password && errors.password && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.password}</div>}
            </div>
            <div className="form-group">
              <label>Confirm Password <span style={{color: '#D92D20'}}>*</span></label>
              <div style={{ position: 'relative' }}>
                <input type={showConfirmPassword ? 'text' : 'password'} className={`form-input ${touched.confirmPassword && errors.confirmPassword ? 'is-invalid' : ''}`} style={{ width: '100%', paddingRight: '40px', ...(touched.confirmPassword && errors.confirmPassword ? { borderColor: '#D92D20' } : {}) }} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} onBlur={handleBlur} required minLength="6" />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: 'var(--text-muted)' }}>
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {touched.confirmPassword && errors.confirmPassword && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.confirmPassword}</div>}
            </div>
          </div>
        </section>

        {/* Education Information */}
        <section>
          <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>Education Information</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Highest Qualification</label>
              <select className="form-input" name="highestQualification" value={formData.highestQualification} onChange={handleChange} onBlur={handleBlur}>
                <option value="">Select Qualification</option>
                <option value="SSLC">SSLC</option>
                <option value="HSC">HSC</option>
                <option value="Diploma">Diploma</option>
                <option value="Bachelor's Degree">Bachelor's Degree</option>
                <option value="Master's Degree">Master's Degree</option>
                <option value="PhD">PhD</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>College/University</label>
              <input type="text" className={`form-input ${touched.college && errors.college ? 'is-invalid' : ''}`} style={touched.college && errors.college ? { borderColor: '#D92D20' } : {}} name="college" value={formData.college} onChange={handleChange} onBlur={handleBlur} />
              {touched.college && errors.college && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.college}</div>}
            </div>
            <div className="form-group">
              <label>Course</label>
              <input type="text" className={`form-input ${touched.course && errors.course ? 'is-invalid' : ''}`} style={touched.course && errors.course ? { borderColor: '#D92D20' } : {}} name="course" value={formData.course} onChange={handleChange} onBlur={handleBlur} />
              {touched.course && errors.course && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.course}</div>}
            </div>
            <div className="form-group">
              <label>Department</label>
              <input type="text" className={`form-input ${touched.department && errors.department ? 'is-invalid' : ''}`} style={touched.department && errors.department ? { borderColor: '#D92D20' } : {}} name="department" value={formData.department} onChange={handleChange} onBlur={handleBlur} />
              {touched.department && errors.department && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.department}</div>}
            </div>
          </div>
        </section>

        {/* Profile Information */}
        <section>
          <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>Profile Information</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Profile Photo (URL or Upload Image)</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="text" className={`form-input ${touched.thumbnailUrl && errors.thumbnailUrl ? 'is-invalid' : ''}`} style={touched.thumbnailUrl && errors.thumbnailUrl ? { borderColor: '#D92D20', flex: 1 } : { flex: 1 }} name="thumbnailUrl" value={formData.thumbnailUrl} onChange={handleChange} onBlur={handleBlur} placeholder="https://..." />
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', margin: 0, display: 'flex', alignItems: 'center' }}>
                  Upload
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/jpg" style={{ display: 'none' }} onChange={(e) => handleFileUpload(e, 'thumbnailUrl')} />
                </label>
              </div>
              {touched.thumbnailUrl && errors.thumbnailUrl && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.thumbnailUrl}</div>}
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Short Bio</label>
              <textarea className={`form-input ${touched.bio && errors.bio ? 'is-invalid' : ''}`} style={touched.bio && errors.bio ? { borderColor: '#D92D20' } : {}} name="bio" value={formData.bio} onChange={handleChange} onBlur={handleBlur} rows="3" placeholder="Tell us about yourself..." maxLength="300"></textarea>
              <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--text-muted)' }}>{formData.bio.length}/300</div>
              {touched.bio && errors.bio && <div style={{color: '#D92D20', fontSize: '12px', marginTop: '4px'}}>{errors.bio}</div>}
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section>
          <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>Preferences (Optional)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Preferred Learning Language</label>
              <select className="form-input" name="preferredLanguage" value={formData.preferredLanguage} onChange={handleChange} onBlur={handleBlur}>
                <option value="English">English</option>
                <option value="Tamil">Tamil</option>
                <option value="Hindi">Hindi</option>
                <option value="Telugu">Telugu</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Kannada">Kannada</option>
              </select>
            </div>
            <div className="form-group">
              <label>Areas of Interest</label>
              <input type="text" className="form-input" name="areasOfInterest" value={formData.areasOfInterest} onChange={handleChange} onBlur={handleBlur} placeholder="Programming, AI, Web Dev..." />
            </div>
          </div>
        </section>

        {/* Agreement */}
        <section>
          <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>Agreement</h4>
          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ margin: 0, fontWeight: 'normal', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="checkbox" name="agreedToTerms" checked={formData.agreedToTerms} onChange={handleChange} required />
              <span>I agree to the{' '}
                <button type="button" onClick={() => setActiveModal('terms')} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', padding: 0, fontSize: 'inherit', textDecoration: 'underline' }}>
                  Terms &amp; Conditions
                </button>
                .
              </span>
            </label>
            <label style={{ margin: 0, fontWeight: 'normal', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="checkbox" name="agreedToPrivacy" checked={formData.agreedToPrivacy} onChange={handleChange} required />
              <span>I agree to the{' '}
                <button type="button" onClick={() => setActiveModal('privacy')} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', padding: 0, fontSize: 'inherit', textDecoration: 'underline' }}>
                  Privacy Policy
                </button>
                .
              </span>
            </label>
          </div>
        </section>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '10px' }}>
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading || !isFormValid}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </div>

        {onGoToLogin && (
          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={onGoToLogin}
              style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', padding: 0, fontSize: 'inherit', fontWeight: 'bold', textDecoration: 'underline' }}
            >
              Sign In here
            </button>
          </div>
        )}
      </form>

      {/* ── Terms & Conditions Modal ── */}
      {activeModal === 'terms' && (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setActiveModal(null)}>
          <div className="modal" style={{ width: '640px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">📋 Terms &amp; Conditions</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div style={{ overflowY: 'auto', padding: '24px', flex: 1, fontSize: '14px', lineHeight: '1.7', color: 'var(--text-secondary)' }}>
              <p style={{ marginBottom: '16px' }}><strong>Effective Date:</strong> January 1, 2025 &nbsp;|&nbsp; <strong>Platform:</strong> LearnSphere LMS</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>1. Acceptance of Terms</h4>
              <p style={{ marginBottom: '16px' }}>By creating an account and using LearnSphere, you agree to be bound by these Terms &amp; Conditions. If you do not agree to all these terms, you must not use this platform.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>2. Account Eligibility</h4>
              <p style={{ marginBottom: '16px' }}>You must be at least 13 years of age to register. By registering, you represent that all information you provide is accurate, current, and complete. You are responsible for maintaining the confidentiality of your account credentials.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>3. Acceptable Use</h4>
              <p style={{ marginBottom: '8px' }}>You agree not to:</p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li>Share your account credentials with third parties.</li>
                <li>Upload, post, or transmit any content that is unlawful, harmful, or harassing.</li>
                <li>Attempt to gain unauthorized access to any part of the platform or other accounts.</li>
                <li>Use the platform to distribute spam, malware, or any unsolicited communications.</li>
                <li>Reproduce, distribute, or commercially exploit any course materials without written permission.</li>
              </ul>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>4. Course Enrollment &amp; Payments</h4>
              <p style={{ marginBottom: '16px' }}>Enrollment in paid courses requires successful payment processing. All fees are stated in INR. Refund requests are evaluated on a case-by-case basis within 7 days of purchase. No refunds will be issued after course materials have been substantially accessed.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>5. Intellectual Property</h4>
              <p style={{ marginBottom: '16px' }}>All course content, videos, quizzes, and materials on LearnSphere are the intellectual property of LearnSphere or its licensed instructors. You are granted a limited, non-transferable license to access course materials solely for personal, non-commercial learning purposes.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>6. Certificates</h4>
              <p style={{ marginBottom: '16px' }}>Certificates of completion are awarded upon meeting all course requirements (completion percentage and any required assessments). LearnSphere reserves the right to revoke certificates in cases of academic dishonesty.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>7. Termination</h4>
              <p style={{ marginBottom: '16px' }}>LearnSphere reserves the right to suspend or permanently terminate your account without notice if you violate these Terms &amp; Conditions. You may also deactivate your account at any time by contacting an administrator.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>8. Limitation of Liability</h4>
              <p style={{ marginBottom: '16px' }}>LearnSphere is provided "as is" without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising out of your use or inability to use the platform.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>9. Changes to Terms</h4>
              <p style={{ marginBottom: '16px' }}>We may update these Terms &amp; Conditions from time to time. Continued use of the platform after changes are posted constitutes your acceptance of the new terms.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>10. Contact</h4>
              <p>For questions about these Terms, please contact the platform administrator through the Help &amp; Support section.</p>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveModal(null)}>Close</button>
              <button type="button" className="btn btn-primary" onClick={() => handleAcceptModal('terms')}>✅ Accept &amp; Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Privacy Policy Modal ── */}
      {activeModal === 'privacy' && (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setActiveModal(null)}>
          <div className="modal" style={{ width: '640px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🔒 Privacy Policy</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div style={{ overflowY: 'auto', padding: '24px', flex: 1, fontSize: '14px', lineHeight: '1.7', color: 'var(--text-secondary)' }}>
              <p style={{ marginBottom: '16px' }}><strong>Effective Date:</strong> January 1, 2025 &nbsp;|&nbsp; <strong>Platform:</strong> LearnSphere LMS</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>1. Information We Collect</h4>
              <p style={{ marginBottom: '8px' }}>When you register and use LearnSphere, we collect the following information:</p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li><strong>Account Information:</strong> Username, email address, and hashed password.</li>
                <li><strong>Profile Information:</strong> Full name, phone number, date of birth, gender, educational background, and bio (optional).</li>
                <li><strong>Learning Activity:</strong> Courses enrolled, lessons completed, quiz scores, XP points earned, and certificates issued.</li>
                <li><strong>Usage Data:</strong> Pages visited, features used, and time spent on the platform for analytics purposes.</li>
                <li><strong>Payment Information:</strong> Order IDs and transaction references (we do not store raw card data — payments are processed by Razorpay).</li>
              </ul>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>2. How We Use Your Information</h4>
              <p style={{ marginBottom: '8px' }}>We use your data to:</p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li>Provide and personalize your learning experience on the platform.</li>
                <li>Track your course progress and issue completion certificates.</li>
                <li>Send system notifications about course updates, announcements, and administrative replies.</li>
                <li>Generate anonymized analytics to improve platform quality.</li>
                <li>Process payments for paid course enrollment.</li>
              </ul>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>3. Data Sharing</h4>
              <p style={{ marginBottom: '16px' }}>We do not sell or rent your personal information to third parties. Your data may be shared only with:</p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li><strong>Instructors:</strong> Course instructors can view enrolled students' usernames and progress for courses they teach.</li>
                <li><strong>Payment Processors:</strong> Razorpay for processing course payments, subject to their own privacy policy.</li>
                <li><strong>Legal Compliance:</strong> When required by law or to protect the safety and security of the platform.</li>
              </ul>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>4. Data Security</h4>
              <p style={{ marginBottom: '16px' }}>All passwords are stored using industry-standard bcrypt hashing. Your data is transmitted over HTTPS. We implement reasonable administrative and technical safeguards to protect your information from unauthorized access.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>5. Your Rights</h4>
              <p style={{ marginBottom: '8px' }}>You have the right to:</p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li>Access, update, or correct your profile information at any time via your profile settings.</li>
                <li>Request deletion of your account and associated personal data by contacting an administrator.</li>
                <li>Opt out of non-essential communications.</li>
              </ul>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>6. Cookies</h4>
              <p style={{ marginBottom: '16px' }}>LearnSphere uses browser local storage (not traditional cookies) to maintain your session token. No third-party tracking cookies are used on this platform.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>7. Children's Privacy</h4>
              <p style={{ marginBottom: '16px' }}>LearnSphere is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If you believe a child under 13 has registered, please contact an administrator immediately.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>8. Changes to This Policy</h4>
              <p style={{ marginBottom: '16px' }}>We may revise this Privacy Policy periodically. We will notify registered users of significant changes via platform notifications. Continued use of LearnSphere after revisions constitutes acceptance of the updated policy.</p>

              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>9. Contact</h4>
              <p>For privacy-related questions or requests, please contact the platform administrator through the Help &amp; Support section within your dashboard.</p>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveModal(null)}>Close</button>
              <button type="button" className="btn btn-primary" onClick={() => handleAcceptModal('privacy')}>✅ Accept &amp; Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
