import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import NotificationBell from './components/NotificationBell.jsx';
import BackToTop from './components/BackToTop.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import AuthModal from './components/AuthModal.jsx';
import HomePage from './pages/HomePage.jsx';
import PublicCategoriesPage from './pages/PublicCategoriesPage.jsx';
import PublicCoursesPage from './pages/PublicCoursesPage.jsx';
import PublicInstructorsPage from './pages/PublicInstructorsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import LessonWorkspace from './pages/LessonWorkspace.jsx';
import StudentLessonView from './pages/StudentLessonView.jsx';
import MyCourses from './pages/MyCourses.jsx';
import AdminCourses from './pages/AdminCourses.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminAddInstructor from './pages/AdminAddInstructor.jsx';
import AdminAddStudent from './pages/AdminAddStudent.jsx';
import PublicRegister from './pages/PublicRegister.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import StudentMyLearning from './pages/StudentMyLearning.jsx';
import AdminPayments from './pages/AdminPayments.jsx';
import AdminAnnouncements from './pages/AdminAnnouncements.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import InstructorLogin from './pages/InstructorLogin.jsx';
import PaymentSuccess from './pages/PaymentSuccess.jsx';
import StudentProfile from './pages/StudentProfile.jsx';
import VerifyCertificate from './pages/VerifyCertificate.jsx';
import { apiFetch } from './utils/api.js';
import { setPageMeta } from './utils/seo.js';

function parseLocation() {
  let path = window.location.pathname;
  if (path.endsWith('/') && path.length > 1) path = path.slice(0, -1);

  const searchParams = new URLSearchParams(window.location.search);
  const params = {};
  if (searchParams.get('courseId')) params.courseId = searchParams.get('courseId');
  if (searchParams.get('lessonId')) params.lessonId = searchParams.get('lessonId');
  if (searchParams.get('code')) params.code = searchParams.get('code');
  if (searchParams.get('q')) params.q = searchParams.get('q');
  if (searchParams.get('category')) params.category = searchParams.get('category');

  if (searchParams.get('page') === 'verify-certificate' || path === '/verify-certificate') {
    return { page: 'verify-certificate', params };
  }
  if (path === '/categories') return { page: 'categories', params };
  if (path === '/courses') return { page: 'courses', params };
  if (path === '/instructors') return { page: 'instructors', params };
  if (path === '/about') return { page: 'about', params };
  if (path === '/contact') return { page: 'contact', params };
  if (path === '/register') return { page: 'register', params };
  if (path === '/admin') return { page: 'admin-users', params };
  if (path === '/instructor') return { page: 'my-courses', params };
  if (path === '/catalog') return { page: 'catalog', params };
  if (path === '/my-learning') return { page: 'my-learning', params };
  if (path === '/certificates') return { page: 'certificates', params };
  if (path === '/profile') return { page: 'student-profile', params };
  if (path === '/course-detail') return { page: 'course-detail', params };
  if (path === '/student-lesson-view') return { page: 'student-lesson-view', params };
  if (path === '/payment-success') return { page: 'payment-success', params };
  if (path === '/dashboard') return { page: 'dashboard', params };

  return { page: 'home', params };
}

const PUBLIC_META = {
  home: { title: '', path: '/', description: 'Master Java, Spring Boot, Web Development, Artificial Intelligence, Cloud Computing, SQL, and more on Skillora.' },
  categories: { title: 'Categories', path: '/categories', description: 'Browse course categories across software development, AI, cloud computing, and databases on Skillora.' },
  courses: { title: 'Courses', path: '/courses', description: 'Explore expert-led courses on Skillora. Search, filter by category, and start learning today.' },
  instructors: { title: 'Instructors', path: '/instructors', description: 'Meet the experienced instructors teaching on Skillora.' },
  about: { title: 'About Us', path: '/about', description: 'Learn about Skillora’s mission, vision, and commitment to career-focused technical education.' },
  contact: { title: 'Contact Us', path: '/contact', description: 'Get in touch with the Skillora team for course, certificate, or instructor inquiries.' },
  'verify-certificate': { title: 'Verify Certificate', path: '/verify-certificate', description: 'Verify the authenticity of any Skillora completion certificate using its unique code.' },
  'course-detail': { title: 'Course Details', path: '/course-detail' },
  register: { title: 'Create Account', path: '/register' },
};

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('lms_token') || null);
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('lms_user');
    return raw ? JSON.parse(raw) : null;
  });

  const initial = parseLocation();
  const [currentPage, setCurrentPage] = useState(() => {
    if (!localStorage.getItem('lms_token') && initial.page === 'dashboard') return 'home';
    if (localStorage.getItem('lms_token') && initial.page === 'home') return 'dashboard';
    return initial.page;
  });
  const [currentParams, setCurrentParams] = useState(initial.params);
  const [navigationHistory, setNavigationHistory] = useState([currentPage]);

  // Auth modal for public "Get Started" CTA
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Light / Dark theme (persisted)
  const [theme, setTheme] = useState(() => localStorage.getItem('skillora_theme') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('skillora_theme', theme);
  }, [theme]);

  // Collapsible sidebar (persisted)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem('skillora_sidebar_collapsed') === 'true'
  );
  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('skillora_sidebar_collapsed', String(next));
      return next;
    });
  };

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const login = (jwtToken, userDetails) => {
    localStorage.setItem('lms_token', jwtToken);
    localStorage.setItem('lms_user', JSON.stringify(userDetails));
    setToken(jwtToken);
    setUser(userDetails);
    setShowAuthModal(false);
    addToast(`Welcome back, ${userDetails.username}.`, 'success');
    setCurrentPage('dashboard');
    setNavigationHistory(['dashboard']);
    window.history.pushState({}, '', '/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    setToken(null);
    setUser(null);
    setCurrentPage('home');
    setCurrentParams({});
    setNavigationHistory(['home']);
    window.history.pushState({}, '', '/');
    addToast('Signed out successfully.', 'info');
  };

  const navigate = useCallback((pageId, params = {}) => {
    setCurrentPage(pageId);
    setCurrentParams(params);
    setNavigationHistory((prev) => {
      if (prev[prev.length - 1] === pageId) return prev;
      return [...prev, pageId];
    });

    const searchParams = new URLSearchParams();
    if (params.courseId) searchParams.set('courseId', params.courseId);
    if (params.lessonId) searchParams.set('lessonId', params.lessonId);
    if (params.code) searchParams.set('code', params.code);
    if (params.q) searchParams.set('q', params.q);
    if (params.category) searchParams.set('category', params.category);
    const queryStr = searchParams.toString() ? `?${searchParams.toString()}` : '';

    let newPath = '/';
    if (!token && ['home', 'categories', 'courses', 'instructors', 'about', 'contact', 'verify-certificate', 'course-detail', 'register'].includes(pageId)) {
      newPath = pageId === 'home' ? '/' : `/${pageId}${queryStr}`;
    } else if (user?.role === 'ADMIN' || pageId.startsWith('admin-')) {
      newPath = '/admin';
    } else if (user?.role === 'INSTRUCTOR' || pageId === 'instructor-students' || pageId === 'create-course' || pageId === 'my-courses') {
      newPath = '/instructor';
    } else {
      switch (pageId) {
        case 'catalog': newPath = `/catalog${queryStr}`; break;
        case 'my-learning': newPath = `/my-learning${queryStr}`; break;
        case 'certificates': newPath = `/certificates${queryStr}`; break;
        case 'student-profile': newPath = `/profile${queryStr}`; break;
        case 'course-detail': newPath = `/course-detail${queryStr}`; break;
        case 'student-lesson-view': newPath = `/student-lesson-view${queryStr}`; break;
        case 'verify-certificate': newPath = `/verify-certificate${queryStr}`; break;
        case 'payment-success': newPath = `/payment-success${queryStr}`; break;
        case 'dashboard':
        default: newPath = `/dashboard${queryStr}`; break;
      }
    }
    window.history.pushState({}, '', newPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [token, user]);

  // Browser Back / Forward sync
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocation();
      if (!token && parsed.page === 'dashboard') {
        setCurrentPage('home');
      } else {
        setCurrentPage(parsed.page);
      }
      setCurrentParams(parsed.params);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [token]);

  // Dynamic page title, description, canonical URL & OG tags
  useEffect(() => {
    const meta = PUBLIC_META[currentPage];
    if (meta) {
      setPageMeta(meta);
    } else {
      const pretty = currentPage.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      setPageMeta({ title: pretty, path: window.location.pathname || '/' });
    }
  }, [currentPage]);

  const goBack = () => {
    if (navigationHistory.length <= 1) return;
    const history = [...navigationHistory];
    history.pop();
    setNavigationHistory(history);
    setCurrentPage(history[history.length - 1]);
  };

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch('/notifications');
      setNotifications(data || []);
    } catch (_) {
      // ignore background poll failures
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [token, fetchNotifications]);

  useEffect(() => {
    const handleOutsideClick = () => setShowNotifDropdown(false);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const renderPublicContent = () => {
    let path = window.location.pathname;
    if (path.endsWith('/') && path.length > 1) path = path.slice(0, -1);

    if (path === '/admin') {
      return <AdminLogin login={login} addToast={addToast} />;
    }
    if (path === '/instructor') {
      return <InstructorLogin login={login} addToast={addToast} />;
    }

    let pageView = <HomePage navigate={navigate} onGetStarted={() => setShowAuthModal(true)} />;
    switch (currentPage) {
      case 'categories':
        pageView = <PublicCategoriesPage navigate={navigate} />;
        break;
      case 'courses':
        pageView = <PublicCoursesPage navigate={navigate} currentParams={currentParams} />;
        break;
      case 'instructors':
        pageView = <PublicInstructorsPage navigate={navigate} />;
        break;
      case 'about':
        pageView = <AboutPage navigate={navigate} onGetStarted={() => setShowAuthModal(true)} />;
        break;
      case 'contact':
        pageView = <ContactPage />;
        break;
      case 'verify-certificate':
        pageView = <VerifyCertificate navigate={navigate} addToast={addToast} currentParams={currentParams} />;
        break;
      case 'course-detail':
        pageView = (
          <CourseDetail
            courseId={currentParams.courseId}
            currentParams={currentParams}
            user={null}
            navigate={navigate}
            addToast={addToast}
            fetchNotifications={() => {}}
          />
        );
        break;
      case 'register':
        pageView = (
          <div className="skillora-page-section">
            <div className="skillora-container" style={{ maxWidth: '640px' }}>
              <PublicRegister navigate={navigate} addToast={addToast} setAuthTab={() => {}} setShowAuthModal={() => setShowAuthModal(true)} />
            </div>
          </div>
        );
        break;
      case 'home':
      default:
        break;
    }

    return (
      <PublicLayout
        currentPage={currentPage}
        navigate={navigate}
        onGetStarted={() => setShowAuthModal(true)}
      >
        {pageView}
      </PublicLayout>
    );
  };

  const renderAuthenticatedContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard currentPage={currentPage} user={user} navigate={navigate} addToast={addToast} />;
      case 'student-profile':
        return <StudentProfile user={user} navigate={navigate} addToast={addToast} />;
      case 'verify-certificate':
        return <VerifyCertificate navigate={navigate} addToast={addToast} currentParams={currentParams} />;
      case 'course-detail':
        return <CourseDetail courseId={currentParams.courseId} currentParams={currentParams} user={user} navigate={navigate} addToast={addToast} fetchNotifications={fetchNotifications} />;
      case 'lesson-workspace':
        return <LessonWorkspace courseId={currentParams.courseId} lessonId={currentParams.lessonId} user={user} navigate={navigate} addToast={addToast} />;
      case 'student-lesson-view':
        return <StudentLessonView courseId={currentParams.courseId} lessonId={currentParams.lessonId} user={user} navigate={navigate} addToast={addToast} />;
      case 'my-learning':
        return <StudentMyLearning user={user} navigate={navigate} addToast={addToast} />;
      case 'catalog':
        return <Dashboard currentPage="catalog" user={user} navigate={navigate} addToast={addToast} />;
      case 'certificates':
        return <Dashboard currentPage="certificates" user={user} navigate={navigate} addToast={addToast} />;
      case 'my-courses':
      case 'create-course':
      case 'edit-course':
      case 'instructor-students':
        return <MyCourses view={currentPage} course={currentParams.course} navigate={navigate} addToast={addToast} />;
      case 'admin-courses':
        return <AdminCourses currentParams={currentParams} navigate={navigate} addToast={addToast} fetchNotifications={fetchNotifications} />;
      case 'admin-users':
        return <AdminUsers filterRole={currentParams.filterRole || 'STUDENT'} navigate={navigate} addToast={addToast} />;
      case 'admin-add-instructor':
        return <AdminAddInstructor navigate={navigate} addToast={addToast} editMode={false} />;
      case 'admin-edit-instructor':
        return <AdminAddInstructor navigate={navigate} addToast={addToast} editMode={true} instructorId={currentParams.instructorId} />;
      case 'admin-view-instructor':
        return <AdminAddInstructor navigate={navigate} addToast={addToast} editMode={true} readOnly={true} instructorId={currentParams.instructorId} />;
      case 'admin-add-student':
        return <AdminAddStudent navigate={navigate} addToast={addToast} />;
      case 'admin-cats':
        return <CategoriesPage navigate={navigate} addToast={addToast} />;
      case 'admin-payments':
        return <AdminPayments navigate={navigate} addToast={addToast} />;
      case 'admin-announcements':
        return <AdminAnnouncements navigate={navigate} addToast={addToast} />;
      case 'payment-success':
        return <PaymentSuccess navigate={navigate} />;
      default:
        return <Dashboard currentPage={currentPage} user={user} navigate={navigate} addToast={addToast} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {!token ? (
        <>
          {renderPublicContent()}
          <AuthModal
            isOpen={showAuthModal}
            initialTab="login"
            onClose={() => setShowAuthModal(false)}
            login={login}
            addToast={addToast}
          />
        </>
      ) : (
        <div
          id="app-shell"
          className={`visible${sidebarCollapsed ? ' app-shell-collapsed' : ''}`}
          style={{ flex: 1, display: 'flex' }}
        >
          <Sidebar
            user={user}
            currentPage={currentPage}
            currentParams={currentParams}
            navigate={navigate}
            logout={logout}
            collapsed={sidebarCollapsed}
            onToggleCollapse={toggleSidebarCollapse}
          />
          <div className="main-content">
            <header className="topbar">
              <div className="topbar-title">
                {navigationHistory.length > 1 && (
                  <button className="btn btn-secondary btn-sm" id="back-btn" onClick={goBack} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '12px', marginRight: '16px' }}>
                    <ArrowLeft size={14} aria-hidden="true" />
                    Back
                  </button>
                )}
                <h2 style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                  {currentPage === 'dashboard' ? 'Learning Dashboard'
                    : currentPage === 'course-detail' ? 'Course Workspace'
                    : currentPage === 'lesson-workspace' ? 'Lesson Workspace'
                    : currentPage === 'admin-users' ? (currentParams.filterRole === 'INSTRUCTOR' ? 'Instructors Management' : 'Students Management')
                    : currentPage.replace(/-/g, ' ').toUpperCase()}
                </h2>
              </div>
              <div className="topbar-actions">
                <NotificationBell
                  notifications={notifications}
                  showNotifDropdown={showNotifDropdown}
                  setShowNotifDropdown={setShowNotifDropdown}
                  fetchNotifications={fetchNotifications}
                  navigate={navigate}
                  user={user}
                  addToast={addToast}
                />
              </div>
            </header>
            <main className="page-content" id="page-content">
              {renderAuthenticatedContent()}
            </main>
          </div>
        </div>
      )}

      <ThemeToggle theme={theme} onToggle={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <BackToTop />
    </div>
  );
}
