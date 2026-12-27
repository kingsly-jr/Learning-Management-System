import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import { CategoryGridSkeleton } from '../components/Skeleton.jsx';

export default function PublicCategoriesPage({ navigate }) {
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/categories'),
      apiFetch('/courses/public'),
    ]).then(([catRes, courseRes]) => {
      if (catRes.status === 'fulfilled' && Array.isArray(catRes.value)) setCategories(catRes.value);
      if (courseRes.status === 'fulfilled' && Array.isArray(courseRes.value)) setCourses(courseRes.value);
      setLoading(false);
    });
  }, []);

  const courseCounts = useMemo(() => {
    const map = {};
    for (const c of courses) {
      const key = String(c.categoryId || '');
      if (key) map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [courses]);

  return (
    <section className="skillora-page-section">
      <div className="skillora-container">
        <div className="skillora-page-header">
          <span className="skillora-eyebrow">Browse by Domain</span>
          <h1>Course Categories</h1>
          <p>Explore structured categories across backend engineering, web development, AI, cloud computing, and databases.</p>
        </div>

        {loading ? (
          <CategoryGridSkeleton count={8} />
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <h3>No categories available yet</h3>
            <p>Check back soon as new learning tracks are added.</p>
          </div>
        ) : (
          <div className="skillora-grid-4">
            {categories.map((cat) => {
              const count = courseCounts[String(cat.id)] || 0;
              return (
                <article key={cat.id} className="skillora-cat-detail-card">
                  {cat.thumbnailUrl ? (
                    <div className="skillora-cat-thumb">
                      <img src={cat.thumbnailUrl} alt={cat.name} loading="lazy" />
                    </div>
                  ) : (
                    <div className="skillora-cat-icon-wrap">
                      <Layers size={22} aria-hidden="true" />
                    </div>
                  )}
                  <h3>{cat.name}</h3>
                  <p>{cat.description || 'Explore expert-led courses and practical projects in this category.'}</p>
                  <div className="skillora-cat-footer">
                    <span className="skillora-cat-count">
                      {count} {count === 1 ? 'Course' : 'Courses'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate('courses', { category: String(cat.id) })}
                    >
                      <span>Explore</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
