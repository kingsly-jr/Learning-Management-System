import React from 'react';
import { ArrowRight, BookOpen, Star } from 'lucide-react';

export default function CourseCard({ course, onView }) {
  const price = Number(course?.price || 0);
  const priceLabel = price > 0 ? `₹${price.toLocaleString('en-IN')}` : 'Free';

  return (
    <article className="skillora-course-card">
      <div className="skillora-course-thumb">
        {course?.thumbnailUrl ? (
          <img src={course.thumbnailUrl} alt={course.title || 'Course thumbnail'} loading="lazy" />
        ) : (
          <div className="skillora-course-thumb-fallback">
            <BookOpen size={36} strokeWidth={1.6} aria-hidden="true" />
          </div>
        )}
        <span className={`skillora-price-pill${price === 0 ? ' free' : ''}`}>{priceLabel}</span>
      </div>

      <div className="skillora-course-body">
        <div className="skillora-course-meta">
          <span className="skillora-course-cat">{course?.categoryName || 'General'}</span>
          {course?.averageRating > 0 && (
            <span className="skillora-course-rating">
              <Star size={14} fill="currentColor" aria-hidden="true" />
              {Number(course.averageRating).toFixed(1)}
            </span>
          )}
        </div>

        <h3 className="skillora-course-title">{course?.title}</h3>
        <p className="skillora-course-instructor">
          {course?.instructorName || 'Skillora Instructor'}
        </p>

        <button
          type="button"
          className="btn btn-secondary skillora-course-btn"
          onClick={() => onView(course.id)}
        >
          <span>View Course Details</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
