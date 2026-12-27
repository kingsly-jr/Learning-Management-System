import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api.js';
import SearchableSelect from '../components/SearchableSelect';

export default function AdminCourses({ currentParams, navigate, addToast, fetchNotifications }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal and form state
  const [showModal, setShowModal] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [categories, setCategories] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialFormState = {
    title: '',
    subtitle: '',
    description: '',
    price: 0,
    thumbnailUrl: '',
    categoryId: '',
    instructorId: '',
    reviewStatus: ''
  };
  const [formData, setFormData] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [formTouched, setFormTouched] = useState({});

  const validateCourseForm = (data) => {
    const errs = {};
    const title = (data.title || '').trim();
    if (!title) {
      errs.title = 'Course title is required.';
    } else if (title.length < 3 || title.length > 100) {
      errs.title = 'Title must be between 3 and 100 characters.';
    } else if (/^\d+$/.test(title)) {
      errs.title = 'Course title must contain valid text (not just numbers).';
    } else if (/[<>]/.test(title)) {
      errs.title = 'HTML tags are not allowed in title.';
    }

    const subtitle = (data.subtitle || '').trim();
    if (subtitle) {
      if (subtitle.length > 150) {
        errs.subtitle = 'Subtitle cannot exceed 150 characters.';
      } else if (/^\d+$/.test(subtitle)) {
        errs.subtitle = 'Subtitle must contain valid text (not just numbers).';
      }
    }

    const description = (data.description || '').trim();
    if (description) {
      if (description.length > 2000) {
        errs.description = 'Description cannot exceed 2000 characters.';
      } else if (/[<>]/.test(description)) {
        errs.description = 'HTML tags are not allowed in description.';
      }
    }

    if (!data.categoryId) {
      errs.categoryId = 'Please select a category.';
    }

    if (!data.instructorId) {
      errs.instructorId = 'Please select an instructor.';
    }

    const price = parseFloat(data.price);
    if (isNaN(price) || price < 0) {
      errs.price = 'Price must be a non-negative number (≥ 0).';
    } else if (price > 100000) {
      errs.price = 'Price cannot exceed ₹1,00,000.';
    }

    const thumbnailUrl = (data.thumbnailUrl || '').trim();
    if (thumbnailUrl && !/^https?:\/\//i.test(thumbnailUrl)) {
      errs.thumbnailUrl = 'Thumbnail URL must start with http:// or https://';
    }

    return errs;
  };

  const loadCourses = async () => {
    setLoading(true);
    try {
      const list = await apiFetch('/courses');
      setCourses(list || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadModalData = async () => {
    try {
      const [cats, users] = await Promise.all([
        apiFetch('/categories'),
        apiFetch('/users')
      ]);
      setCategories((cats || []).map(c => ({ id: c.id, label: c.name })));
      setInstructors((users || []).filter(u => u.role === 'INSTRUCTOR').map(i => ({ id: i.id, label: `${i.username} (${i.email})` })));
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadCourses();
    loadModalData();
    if (currentParams?.openNewCourse) {
      openNewModal();
    }
  }, [currentParams]);

  const handleFormChange = (e) => {
    const { id, value } = e.target;
    const nextForm = { ...formData, [id]: value };
    setFormData(nextForm);
    setFormTouched(prev => ({ ...prev, [id]: true }));
    setFormErrors(validateCourseForm(nextForm));
  };

  const handleFormSubmit = async (e, isDraft = false, isPublish = false) => {
    if (e && e.preventDefault) e.preventDefault();

    // Touch all fields on submit attempt
    const allTouched = {
      title: true, subtitle: true, description: true,
      categoryId: true, instructorId: true, price: true, thumbnailUrl: true
    };
    setFormTouched(allTouched);

    const validationErrors = validateCourseForm(formData);
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstErr = Object.values(validationErrors)[0];
      return addToast(firstErr, 'error');
    }

    setIsSubmitting(true);
    try {
      const method = editingCourseId ? 'PUT' : 'POST';
      const endpoint = editingCourseId ? `/courses/${editingCourseId}` : '/courses';
      
      const payload = {
        ...formData,
        price: parseFloat(formData.price) || 0
      };
      
      if (isDraft === true) {
        payload.reviewStatus = 'DRAFT';
      } else if (isPublish === true) {
        payload.reviewStatus = 'APPROVED';
      } else if (editingCourseId) {
        payload.reviewStatus = formData.reviewStatus;
      }

      await apiFetch(endpoint, {
        method: method,
        body: JSON.stringify(payload)
      });
      addToast(editingCourseId ? (isPublish ? 'Course published successfully! 🚀' : 'Course updated successfully! 🚀') : (isDraft === true ? 'Course saved as draft! 🚀' : 'Course created and published successfully! 🚀'), 'success');
      setShowModal(false);
      setFormData(initialFormState);
      setEditingCourseId(null);
      loadCourses();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const approveReview = async (id) => {
    try {
      await apiFetch(`/courses/${id}/approve`, { method: 'POST' });
      addToast('Course review approved and published! 🚀', 'success');
      fetchNotifications();
      loadCourses();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const rejectReview = async (id) => {
    try {
      await apiFetch(`/courses/${id}/reject`, { method: 'POST' });
      addToast('Course review rejected. Notification dispatched.', 'info');
      fetchNotifications();
      loadCourses();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const deleteCourse = (id) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/courses/${deleteTarget}`, { method: 'DELETE' });
      addToast('Course deleted successfully.', 'info');
      loadCourses();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const openNewModal = () => {
    setFormData(initialFormState);
    setFormErrors({});
    setFormTouched({});
    setEditingCourseId(null);
    setShowModal(true);
  };

  const openUpdateModal = (c) => {
    const newForm = {
      title: c.title || '',
      subtitle: c.subtitle || '',
      description: c.description || '',
      price: c.price || 0,
      thumbnailUrl: c.thumbnailUrl || '',
      categoryId: c.categoryId || '',
      instructorId: c.instructorId || '',
      reviewStatus: c.reviewStatus || 'DRAFT'
    };
    setFormData(newForm);
    setFormErrors({});
    setFormTouched({});
    setEditingCourseId(c.id);
    setShowModal(true);
  };

  if (loading) {
    return <div className="loading-overlay" style={{ position: 'relative', height: '100px' }}><div className="spinner"></div></div>;
  }

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.instructorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.categoryName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="section-header" style={{ marginBottom: '24px' }}>
        <h3>All Courses ({filteredCourses.length})</h3>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Search courses..."
            className="form-input" 
            style={{ width: '250px' }}
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
          <button className="btn btn-primary btn-sm" onClick={openNewModal}>➕ New Course</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Instructor</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCourses.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No courses found.
                </td>
              </tr>
            ) : (
              filteredCourses.map((c, index) => {
                const statusLabel = c.reviewStatus === 'APPROVED' ? 'Published' : c.reviewStatus === 'PENDING' ? 'Pending Review' : c.reviewStatus === 'REJECTED' ? 'Rejected' : 'Draft';
              const badgeClass = c.reviewStatus === 'APPROVED' ? 'badge-published' : 'badge-draft';

              return (
                <tr key={c.id}>
                  <td className="text-muted">{index + 1}</td>
                  <td><strong>{c.title}</strong></td>
                  <td>{c.instructorName || '—'}</td>
                  <td>{c.categoryName || 'Uncategorized'}</td>
                  <td>₹{(c.price || 0).toFixed(2)}</td>
                  <td>
                    <span className={badgeClass} style={{ display: 'inline-block', fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', textTransform: 'uppercase' }}>
                      {statusLabel}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate('course-detail', { courseId: c.id })}>View</button>
                      <button className="btn btn-primary btn-sm" onClick={() => openUpdateModal(c)}>Update</button>
                      {c.reviewStatus === 'PENDING' ? (
                        <React.Fragment>
                          <button className="btn btn-success btn-sm" onClick={() => approveReview(c.id)}>Approve</button>
                          <button className="btn btn-danger btn-sm" onClick={() => rejectReview(c.id)}>Reject</button>
                        </React.Fragment>
                      ) : (
                        <button className="btn btn-danger btn-sm" onClick={() => deleteCourse(c.id)}>Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
          </tbody>
        </table>
      </div>

      {/* CREATE COURSE MODAL */}
      {showModal && (
        <div className="modal-overlay open">
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>{editingCourseId ? 'Update Course' : 'Create & Assign Course'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={(e) => handleFormSubmit(e, false, false)} className="modal-body">
              <div className="form-group mb-3">
                <label className="form-label">Course Title *</label>
                <input
                  id="title"
                  className={`form-input ${formTouched.title && formErrors.title ? 'is-invalid' : ''}`}
                  style={formTouched.title && formErrors.title ? { borderColor: '#D92D20' } : {}}
                  placeholder="e.g. Advanced React Development"
                  value={formData.title}
                  onChange={handleFormChange}
                  onBlur={() => setFormTouched(prev => ({ ...prev, title: true }))}
                  required
                />
                {formTouched.title && formErrors.title && <div style={{ color: '#D92D20', fontSize: '12px', marginTop: '4px' }}>{formErrors.title}</div>}
              </div>

              <div className="form-group mb-3">
                <label className="form-label">Subtitle</label>
                <input
                  id="subtitle"
                  className={`form-input ${formTouched.subtitle && formErrors.subtitle ? 'is-invalid' : ''}`}
                  style={formTouched.subtitle && formErrors.subtitle ? { borderColor: '#D92D20' } : {}}
                  placeholder="Short tagline for the course"
                  value={formData.subtitle}
                  onChange={handleFormChange}
                  onBlur={() => setFormTouched(prev => ({ ...prev, subtitle: true }))}
                />
                {formTouched.subtitle && formErrors.subtitle && <div style={{ color: '#D92D20', fontSize: '12px', marginTop: '4px' }}>{formErrors.subtitle}</div>}
              </div>

              <div className="form-group mb-3">
                <label className="form-label">Description</label>
                <textarea
                  id="description"
                  className={`form-input ${formTouched.description && formErrors.description ? 'is-invalid' : ''}`}
                  style={formTouched.description && formErrors.description ? { borderColor: '#D92D20' } : {}}
                  rows="3"
                  placeholder="What will students learn in this course?"
                  value={formData.description}
                  onChange={handleFormChange}
                  onBlur={() => setFormTouched(prev => ({ ...prev, description: true }))}
                ></textarea>
                {formTouched.description && formErrors.description && <div style={{ color: '#D92D20', fontSize: '12px', marginTop: '4px' }}>{formErrors.description}</div>}
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="mb-3">
                <div className="form-group">
                  <label className="form-label">Assign Category *</label>
                  <SearchableSelect
                    options={categories}
                    value={formData.categoryId}
                    onChange={(val) => {
                      const nextForm = { ...formData, categoryId: val };
                      setFormData(nextForm);
                      setFormTouched(prev => ({ ...prev, categoryId: true }));
                      setFormErrors(validateCourseForm(nextForm));
                    }}
                    placeholder="Search category..."
                  />
                  {formTouched.categoryId && formErrors.categoryId && <div style={{ color: '#D92D20', fontSize: '12px', marginTop: '4px' }}>{formErrors.categoryId}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Assign Instructor *</label>
                  <SearchableSelect
                    options={instructors}
                    value={formData.instructorId}
                    onChange={(val) => {
                      const nextForm = { ...formData, instructorId: val };
                      setFormData(nextForm);
                      setFormTouched(prev => ({ ...prev, instructorId: true }));
                      setFormErrors(validateCourseForm(nextForm));
                    }}
                    placeholder="Search instructor..."
                  />
                  {formTouched.instructorId && formErrors.instructorId && <div style={{ color: '#D92D20', fontSize: '12px', marginTop: '4px' }}>{formErrors.instructorId}</div>}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="mb-4">
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    max="100000"
                    step="0.01"
                    className={`form-input ${formTouched.price && formErrors.price ? 'is-invalid' : ''}`}
                    style={formTouched.price && formErrors.price ? { borderColor: '#D92D20' } : {}}
                    value={formData.price}
                    onChange={handleFormChange}
                    onBlur={() => setFormTouched(prev => ({ ...prev, price: true }))}
                  />
                  {formTouched.price && formErrors.price && <div style={{ color: '#D92D20', fontSize: '12px', marginTop: '4px' }}>{formErrors.price}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Thumbnail URL</label>
                  <input
                    id="thumbnailUrl"
                    type="text"
                    className={`form-input ${formTouched.thumbnailUrl && formErrors.thumbnailUrl ? 'is-invalid' : ''}`}
                    style={formTouched.thumbnailUrl && formErrors.thumbnailUrl ? { borderColor: '#D92D20' } : {}}
                    placeholder="https://..."
                    value={formData.thumbnailUrl}
                    onChange={handleFormChange}
                    onBlur={() => setFormTouched(prev => ({ ...prev, thumbnailUrl: true }))}
                  />
                  {formTouched.thumbnailUrl && formErrors.thumbnailUrl && <div style={{ color: '#D92D20', fontSize: '12px', marginTop: '4px' }}>{formErrors.thumbnailUrl}</div>}
                </div>
              </div>

              <div className="modal-footer" style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                {!editingCourseId && (
                  <button type="button" className="btn btn-secondary" onClick={(e) => handleFormSubmit(e, true, false)} disabled={isSubmitting}>
                    Save as Draft
                  </button>
                )}
                {editingCourseId && formData.reviewStatus !== 'APPROVED' && (
                  <button type="button" className="btn btn-success" onClick={(e) => handleFormSubmit(e, false, true)} disabled={isSubmitting}>
                    Update & Publish
                  </button>
                )}
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : editingCourseId ? 'Update Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay open" onClick={() => setDeleteTarget(null)} style={{ zIndex: 1000 }}>
          <div className="modal" style={{ width: '400px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 16px 0', width: '100%', textAlign: 'center' }}>
              Delete Course
            </h3>
            <div style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '15px' }}>
              Are you sure you want to delete this course permanently? This action cannot be undone.
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={confirmDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
