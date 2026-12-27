import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import { InstructorGridSkeleton } from '../components/Skeleton.jsx';

export default function PublicInstructorsPage({ navigate }) {
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/users/public/instructors'),
      apiFetch('/courses/public'),
    ]).then(([instRes, courseRes]) => {
      if (instRes.status === 'fulfilled' && Array.isArray(instRes.value)) setInstructors(instRes.value);
      if (courseRes.status === 'fulfilled' && Array.isArray(courseRes.value)) setCourses(courseRes.value);
      setLoading(false);
    });
  }, []);

  const getCourseCount = (inst) =>
    courses.filter(
      (c) =>
        (c.instructorName && (c.instructorName === inst.fullName || c.instructorName === inst.username)) ||
        String(c.instructorId) === String(inst.id)
    ).length;

  return (
    <section className="skillora-page-section">
      <div className="skillora-container">
        <div className="skillora-page-header">
          <span className="skillora-eyebrow">Expert Educators</span>
          <h1>Meet Our Instructors</h1>
          <p>Learn from practicing engineers, architects, and educators committed to practical mastery.</p>
        </div>

        {loading ? (
          <InstructorGridSkeleton count={4} />
        ) : instructors.length === 0 ? (
          <div className="empty-state">
            <h3>No instructor profiles yet</h3>
            <p>Instructor profiles will appear here once published.</p>
          </div>
        ) : (
          <div className="skillora-grid-4">
            {instructors.map((inst) => {
              const name = inst.fullName || inst.username;
              const count = getCourseCount(inst);
              return (
                <article key={inst.id} className="skillora-instructor-card detailed">
                  <div className="skillora-inst-avatar large">
                    {inst.thumbnailUrl ? (
                      <img src={inst.thumbnailUrl} alt={name} loading="lazy" />
                    ) : (
                      <span>{name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <h3>{name}</h3>
                  <p className="skillora-inst-title">{inst.professionalTitle || 'Course Instructor'}</p>
                  {inst.skills && <p className="skillora-inst-skills">{inst.skills}</p>}
                  <p className="skillora-inst-bio">
                    {inst.bio || 'Helping students build strong foundations and production-ready skills.'}
                  </p>
                  <div className="skillora-inst-meta">
                    <BookOpen size={14} aria-hidden="true" />
                    <span>{count} {count === 1 ? 'Course' : 'Courses'}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm btn-full"
                    onClick={() => navigate('courses', { q: name })}
                  >
                    View Courses
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
