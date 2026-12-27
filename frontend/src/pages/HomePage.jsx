import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  Layers,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import CourseCard from '../components/CourseCard.jsx';

const BENEFITS = [
  {
    icon: BookOpen,
    title: 'Structured Learning Paths',
    text: 'Follow well-organized courses with video lessons, quizzes, and hands-on assignments.',
  },
  {
    icon: Users,
    title: 'Expert-Led Instruction',
    text: 'Learn directly from experienced practitioners with real-world industry backgrounds.',
  },
  {
    icon: ShieldCheck,
    title: 'Verifiable Certificates',
    text: 'Earn completion certificates with unique codes anyone can verify online instantly.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'Skillora helped me go from basic Java syntax to building production Spring Boot APIs with confidence.',
    name: 'Arjun Nair',
    role: 'Backend Developer',
  },
  {
    quote: 'The structured lessons, quizzes, and instant certificate verification made upskilling seamless for my career.',
    name: 'Priya Menon',
    role: 'Full-Stack Engineer',
  },
  {
    quote: 'Clear explanations and practical assignments kept me motivated all the way to course completion.',
    name: 'Rahul Sharma',
    role: 'Cloud Associate',
  },
];

const FAQS = [
  {
    q: 'How do I enroll in a course on Skillora?',
    a: 'Click Get Started to create a free student account, browse the Courses page, and enroll in any free or paid course.',
  },
  {
    q: 'Are Skillora certificates verifiable?',
    a: 'Yes. Every completion certificate includes a unique code that employers and institutions can verify on our Verify Certificate page.',
  },
  {
    q: 'Can I learn at my own pace?',
    a: 'Yes. Once enrolled, you can access course lessons, quizzes, and assignments anytime and track your progress automatically.',
  },
  {
    q: 'How do I become an instructor?',
    a: 'Reach out through our Contact page with your background and teaching interests. Our team reviews every inquiry carefully.',
  },
];

export default function HomePage({ navigate, onGetStarted }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/categories'),
      apiFetch('/courses/public'),
      apiFetch('/users/public/instructors'),
    ]).then(([catRes, courseRes, instRes]) => {
      if (catRes.status === 'fulfilled' && Array.isArray(catRes.value)) setCategories(catRes.value);
      if (courseRes.status === 'fulfilled' && Array.isArray(courseRes.value)) setCourses(courseRes.value);
      if (instRes.status === 'fulfilled' && Array.isArray(instRes.value)) setInstructors(instRes.value);
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate('courses', q ? { q } : {});
  };

  const previewCategories = categories.slice(0, 4);
  const featuredCourses = courses.slice(0, 4);
  const previewInstructors = instructors.slice(0, 4);
  const trendingCourse = courses[0];

  return (
    <div className="skillora-home">
      {/* ─── HERO ─── */}
      <section className="skillora-hero">
        <div className="skillora-container skillora-hero-grid">
          <div className="skillora-hero-left">
            <span className="skillora-eyebrow">Learn Today. Lead Tomorrow.</span>
            <h1 className="skillora-hero-title">Learn Skills That Shape Your Future</h1>
            <p className="skillora-hero-desc">
              Master Java, Spring Boot, Web Development, Artificial Intelligence, Cloud Computing, SQL, and more through expert-led courses designed for career growth.
            </p>

            <form className="skillora-hero-search" onSubmit={handleSearch} role="search">
              <Search size={18} className="skillora-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Java, Spring Boot, AI, Cloud, SQL..."
                aria-label="Search courses"
              />
              <button type="submit" className="btn btn-primary">Search</button>
            </form>

            <div className="skillora-hero-actions">
              <button type="button" className="btn btn-primary" onClick={() => navigate('courses')}>
                <span>Explore Courses</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button type="button" className="btn btn-secondary" onClick={onGetStarted}>
                Get Started
              </button>
            </div>

            <div className="skillora-hero-stats">
              <div>
                <strong>{courses.length > 0 ? `${courses.length}+` : 'Live'}</strong>
                <span>Expert Courses</span>
              </div>
              <div>
                <strong>{categories.length > 0 ? `${categories.length}+` : 'Curated'}</strong>
                <span>Categories</span>
              </div>
              <div>
                <strong>{instructors.length > 0 ? `${instructors.length}+` : 'Industry'}</strong>
                <span>Instructors</span>
              </div>
            </div>
          </div>

          <div className="skillora-hero-right" aria-hidden="true">
            <div className="skillora-float-card primary">
              <div className="skillora-float-icon">
                <BookOpen size={20} />
              </div>
              <div>
                <p className="skillora-float-label">Course in Progress</p>
                <p className="skillora-float-title">
                  {trendingCourse?.title || 'Java & Spring Boot Mastery'}
                </p>
                <div className="skillora-mini-progress">
                  <span style={{ width: '72%' }} />
                </div>
              </div>
            </div>

            <div className="skillora-float-card secondary">
              <div className="skillora-float-icon accent">
                <Award size={20} />
              </div>
              <div>
                <p className="skillora-float-label">Certificate Earned</p>
                <p className="skillora-float-title">Verified Completion Credential</p>
              </div>
            </div>

            <div className="skillora-float-card tertiary">
              <div className="skillora-float-icon info">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="skillora-float-label">Trending Path</p>
                <p className="skillora-float-title">AI, Cloud &amp; Full-Stack Engineering</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── POPULAR CATEGORIES PREVIEW ─── */}
      <section className="skillora-section skillora-section-alt">
        <div className="skillora-container">
          <div className="skillora-section-head">
            <div>
              <h2>Popular Categories</h2>
              <p>Explore focused learning tracks aligned with today&apos;s technical careers.</p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('categories')}>
              <span>Explore All Categories</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="skillora-grid-4">
            {previewCategories.length > 0 ? (
              previewCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="skillora-cat-card"
                  onClick={() => navigate('courses', { category: String(cat.id) })}
                >
                  <div className="skillora-cat-icon-wrap">
                    <Layers size={20} aria-hidden="true" />
                  </div>
                  <h3>{cat.name}</h3>
                  <p>{cat.description || 'Discover structured courses in this domain.'}</p>
                </button>
              ))
            ) : (
              <p className="skillora-muted-note">Categories will appear here once published.</p>
            )}
          </div>
        </div>
      </section>

      {/* ─── FEATURED COURSES PREVIEW ─── */}
      <section className="skillora-section">
        <div className="skillora-container">
          <div className="skillora-section-head">
            <div>
              <h2>Featured Courses</h2>
              <p>Start building practical, job-ready skills with our curated catalog.</p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('courses')}>
              <span>View All Courses</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="skillora-grid-4">
            {featuredCourses.length > 0 ? (
              featuredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onView={(courseId) => navigate('course-detail', { courseId })}
                />
              ))
            ) : (
              <p className="skillora-muted-note">Featured courses will appear here once published.</p>
            )}
          </div>
        </div>
      </section>

      {/* ─── WHY CHOOSE SKILLORA ─── */}
      <section className="skillora-section skillora-section-alt">
        <div className="skillora-container">
          <div className="skillora-section-head centered">
            <div>
              <h2>Why Choose Skillora</h2>
              <p>Built for focused learning, measurable progress, and recognized outcomes.</p>
            </div>
          </div>

          <div className="skillora-grid-3">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="skillora-benefit-card">
                  <div className="skillora-benefit-icon">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── INSTRUCTORS PREVIEW ─── */}
      <section className="skillora-section">
        <div className="skillora-container">
          <div className="skillora-section-head">
            <div>
              <h2>Meet Our Instructors</h2>
              <p>Learn from dedicated educators and experienced practitioners.</p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('instructors')}>
              <span>View All Instructors</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="skillora-grid-4">
            {previewInstructors.length > 0 ? (
              previewInstructors.map((inst) => (
                <div key={inst.id} className="skillora-instructor-card">
                  <div className="skillora-inst-avatar">
                    {inst.thumbnailUrl ? (
                      <img src={inst.thumbnailUrl} alt={inst.fullName || inst.username} />
                    ) : (
                      <span>{(inst.fullName || inst.username || 'I').charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <h3>{inst.fullName || inst.username}</h3>
                  <p className="skillora-inst-title">{inst.professionalTitle || 'Course Instructor'}</p>
                  <p className="skillora-inst-bio">
                    {inst.bio || 'Dedicated to guiding learners through practical, modern software skills.'}
                  </p>
                </div>
              ))
            ) : (
              <p className="skillora-muted-note">Instructor profiles will appear here as courses go live.</p>
            )}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="skillora-section skillora-section-alt">
        <div className="skillora-container">
          <div className="skillora-section-head centered">
            <div>
              <h2>Student Stories</h2>
              <p>How learners use Skillora to accelerate their careers.</p>
            </div>
          </div>

          <div className="skillora-grid-3">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.name} className="skillora-testimonial-card">
                <p>&ldquo;{t.quote}&rdquo;</p>
                <footer>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ABOUT & VERIFY STRIP ─── */}
      <section className="skillora-section">
        <div className="skillora-container skillora-split-cta">
          <div className="skillora-strip-card">
            <h3>About Skillora</h3>
            <p>Our mission is to make structured, career-focused technical education accessible, measurable, and rewarding for every learner.</p>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('about')}>
              <span>Learn More About Us</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="skillora-strip-card">
            <h3>Verify a Certificate</h3>
            <p>Employers and academic institutions can confirm the authenticity of any Skillora completion certificate using its unique code.</p>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('verify-certificate')}>
              <span>Verify Certificate</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="skillora-section skillora-section-alt">
        <div className="skillora-container">
          <div className="skillora-section-head centered">
            <div>
              <h2>Frequently Asked Questions</h2>
              <p>Quick answers about enrolling, learning, and certificates on Skillora.</p>
            </div>
          </div>

          <div className="faq-accordion">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`faq-item${isOpen ? ' active' : ''}`}>
                  <button
                    type="button"
                    className="faq-header"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} className="faq-icon" aria-hidden="true" />
                  </button>
                  {isOpen && (
                    <div className="faq-content">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="skillora-section">
        <div className="skillora-container">
          <div className="skillora-final-cta">
            <h2>Ready to Start Learning?</h2>
            <p>Join Skillora today and take the next confident step toward your goals.</p>
            <div className="skillora-hero-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={onGetStarted}>
                Get Started
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('contact')}>
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
