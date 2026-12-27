import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import CourseCard from '../components/CourseCard.jsx';
import { CourseGridSkeleton } from '../components/Skeleton.jsx';

const PAGE_SIZE = 8;

export default function PublicCoursesPage({ navigate, currentParams = {} }) {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(currentParams.q || '');
  const [categoryId, setCategoryId] = useState(currentParams.category || '');
  const [sortBy, setSortBy] = useState('default');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setSearch(currentParams.q || '');
    setCategoryId(currentParams.category || '');
  }, [currentParams.q, currentParams.category]);

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/courses/public'),
      apiFetch('/categories'),
    ]).then(([courseRes, catRes]) => {
      if (courseRes.status === 'fulfilled' && Array.isArray(courseRes.value)) setCourses(courseRes.value);
      if (catRes.status === 'fulfilled' && Array.isArray(catRes.value)) setCategories(catRes.value);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = courses.filter((c) => {
      const matchCat = !categoryId || String(c.categoryId) === String(categoryId);
      const matchQ =
        !q ||
        (c.title || '').toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.categoryName || '').toLowerCase().includes(q) ||
        (c.instructorName || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === 'title') {
      list = [...list].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return list;
  }, [courses, search, categoryId, sortBy]);

  const displayed = filtered.slice(0, visibleCount);

  return (
    <section className="skillora-page-section">
      <div className="skillora-container">
        <div className="skillora-page-header">
          <span className="skillora-eyebrow">Course Catalog</span>
          <h1>Explore Courses</h1>
          <p>Filter, search, and find the right course to build real-world skills.</p>
        </div>

        <div className="skillora-filter-bar">
          <div className="skillora-filter-search">
            <Search size={18} className="skillora-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }}
              placeholder="Search by course title, topic, or instructor..."
              aria-label="Search courses"
            />
          </div>

          <select
            className="form-input skillora-filter-select"
            value={categoryId}
            onChange={(e) => { setCategoryId(e.target.value); setVisibleCount(PAGE_SIZE); }}
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
            ))}
          </select>

          <select
            className="form-input skillora-filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort courses"
          >
            <option value="default">Sort: Featured</option>
            <option value="title">Title (A–Z)</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          <CourseGridSkeleton count={8} />
        ) : displayed.length === 0 ? (
          <div className="empty-state">
            <h3>No courses match your filters</h3>
            <p>Try clearing your search or selecting a different category.</p>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ marginTop: '16px' }}
              onClick={() => { setSearch(''); setCategoryId(''); setSortBy('default'); }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <p className="skillora-results-count">
              Showing {displayed.length} of {filtered.length} {filtered.length === 1 ? 'course' : 'courses'}
            </p>
            <div className="skillora-grid-4">
              {displayed.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onView={(courseId) => navigate('course-detail', { courseId })}
                />
              ))}
            </div>
            {visibleCount < filtered.length && (
              <div style={{ textAlign: 'center', marginTop: '36px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  Load More Courses
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
