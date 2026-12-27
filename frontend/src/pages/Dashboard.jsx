import React, { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../utils/api.js';
import StudentDashboardMock from '../components/StudentDashboardMock.jsx';
import InstructorDashboardMock from '../components/InstructorDashboardMock.jsx';
import AdminDashboardMock from '../components/AdminDashboardMock.jsx';

export default function Dashboard({ user, navigate, addToast, currentPage = 'dashboard' }) {
  const [stats, setStats] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  // Track whether we have ever loaded data — allows showing stale data while refreshing
  const hasData = useRef(false);

  const loadDashboardData = async () => {
    // Only show full spinner on first load; subsequent refreshes happen silently
    if (!hasData.current) setLoading(true);
    try {
      if (user.role === 'INSTRUCTOR') {
        const [dashData, instructorCourses, instructorStats] = await Promise.all([
          apiFetch('/instructor/dashboard/data'),
          apiFetch('/courses'),
          apiFetch('/analytics/instructor').catch(() => ({}))
        ]);
        setDashboardData(dashData || {});
        setStats({ ...(dashData?.stats || {}), ...instructorStats });
        setMyCourses(instructorCourses || []);
      } else if (user.role === 'ADMIN') {
        const [usersList, coursesList, categoriesList, activitiesList, notificationsList, feedbacksList, adminStats] = await Promise.all([
          apiFetch('/users').catch(() => []),
          apiFetch('/courses').catch(() => []),
          apiFetch('/categories').catch(() => []),
          apiFetch('/admin/activities').catch(() => []),
          apiFetch('/notifications').catch(() => []),
          apiFetch('/feedbacks/recent').catch(() => []),
          apiFetch('/analytics/admin').catch(() => ({})),
        ]);
        const numStudents = usersList ? usersList.filter(u => u.role === 'STUDENT').length : 0;
        const numInstructors = usersList ? usersList.filter(u => u.role === 'INSTRUCTOR').length : 0;
        setStats({
          totalStudents: numStudents,
          totalInstructors: numInstructors,
          totalCourses: coursesList ? coursesList.length : 0,
          totalCategories: categoriesList ? categoriesList.length : 0,
          ...adminStats
        });
        setDashboardData({
          users: usersList || [],
          courses: coursesList || [],
          categories: categoriesList || [],
          activities: activitiesList || [],
          notifications: notificationsList || [],
          feedbacks: feedbacksList || [],
        });
      } else {
        // STUDENT — all 3 fetches run concurrently
        const [dashData, enrolledList, allCourses] = await Promise.all([
          apiFetch('/student/dashboard/data').catch(e => { console.warn('Dashboard data fetch failed:', e.message); return null; }),
          apiFetch('/student/courses').catch(e => { console.warn('Enrolled courses fetch failed:', e.message); return []; }),
          apiFetch('/courses').catch(e => { console.warn('All courses fetch failed:', e.message); return []; }),
        ]);

        setDashboardData(dashData || {});
        setStats(dashData?.stats || {});
        setMyCourses(enrolledList || []);
        const enrolledIds = (enrolledList || []).map(c => c.id);
        const filteredCatalog = (allCourses || []).filter(c => c.published && !enrolledIds.includes(c.id));
        setCatalog(filteredCatalog);
      }
      hasData.current = true;
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  // ── Skeleton loader (only shown on very first load, not on tab switches) ──
  if (loading && !hasData.current) {
    return (
      <div style={{ padding: '28px' }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            height: '80px', borderRadius: '14px', marginBottom: '16px',
            background: 'rgba(21, 25, 30, 0.03)',
            animation: 'pulse 1.5s ease-in-out infinite',
          }} />
        ))}
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
      </div>
    );
  }

  const enrollInCourse = async (course) => {
    try {
      // Free course
      if (!course.price || course.price <= 0) {
        await apiFetch(`/student/courses/${course.id}/enroll`, { method: 'POST' });
        addToast('Successfully enrolled in course! 🎓', 'success');
        loadDashboardData();
        return;
      }

      // Paid course flow (Razorpay)
      const data = await apiFetch(`/payments/create-order/${course.id}`, { method: 'POST' });
      if (!data.orderId) throw new Error("Failed to create payment order");

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: course.price * 100,
        currency: "INR",
        name: "LearnSphere LMS",
        description: `Enroll in ${course.title}`,
        order_id: data.orderId,
        handler: async function (response) {
          try {
            await apiFetch(`/payments/verify-payment`, {
              method: 'POST',
              body: JSON.stringify(response)
            });
            addToast('Payment successful! Welcome to the course. 🎓', 'success');
            loadDashboardData();
          } catch (err) {
            addToast('Payment verification failed: ' + err.message, 'error');
          }
        },
        prefill: {
          name: user?.username,
          email: user?.email,
        },
        theme: {
          color: "#FF3D00",
        },
      };

      if (!window.Razorpay) {
        addToast('Payment gateway script failed to load. Please refresh the page.', 'error');
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        addToast('Payment failed: ' + response.error.description, 'error');
      });
      rzp.open();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (loading) {
    return <div className="loading-overlay" style={{ position: 'relative', height: '100px' }}><div className="spinner"></div></div>;
  }

  // ─── ADMIN DASHBOARD ───
  if (user.role === 'ADMIN') {
    return (
      <AdminDashboardMock
        stats={stats}
        users={dashboardData?.users || []}
        courses={dashboardData?.courses || []}
        categories={dashboardData?.categories || []}
        activities={dashboardData?.activities || []}
        notifications={dashboardData?.notifications || []}
        feedbacks={dashboardData?.feedbacks || []}
        navigate={navigate}
        addToast={addToast}
        reloadData={loadDashboardData}
      />
    );
  }

  // ─── INSTRUCTOR DASHBOARD ───
  if (user.role === 'INSTRUCTOR') {
    return (
      <InstructorDashboardMock 
        user={user} 
        dashboardData={dashboardData} 
        myCourses={myCourses}
        navigate={navigate} 
        addToast={addToast} 
        reloadData={loadDashboardData} 
      />
    );
  }


  // ─── STUDENT / GRADUATE LEARNING DASHBOARD ───
  return (
    <div>
      {currentPage === 'dashboard' && dashboardData && (
        <StudentDashboardMock 
          user={user} 
          stats={stats} 
          dashboardData={dashboardData}
          myCourses={myCourses} 
          catalog={catalog} 
          navigate={navigate} 
          enrollInCourse={enrollInCourse} 
        />
      )}
      {/* Fallback for catalog view if needed */}
      {currentPage === 'catalog' && (
        <>
          <div className="section-header" style={{ marginTop: '0' }}>
            <h3>Recommended For You ({catalog.length})</h3>
          </div>

          <div className="courses-grid">
            {catalog.length === 0 ? (
              <div className="empty-state" style={{ width: '100%' }}>No new courses available. Check back soon!</div>
            ) : (
              catalog.map(c => (
                <div key={c.id} className="course-card">
                  <div className="course-thumb">
                    {c.thumbnailUrl ? <img src={c.thumbnailUrl} alt={c.title} /> : <div className="course-thumb-placeholder">📚</div>}
                    <span className="course-badge badge-published" style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', textTransform: 'uppercase' }}>
                      Available
                    </span>
                  </div>
                  <div className="course-body">
                    <div className="course-category">{c.categoryName || 'Uncategorized'}</div>
                    <div className="course-title">{c.title}</div>
                    <div className="course-instructor">Instructed by: {c.instructorName || '—'}</div>
                    <div className="course-price">₹{(c.price || 0).toFixed(2)}</div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                      <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => navigate('course-detail', { courseId: c.id })}>
                        👁️ View Details
                      </button>
                      <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => enrollInCourse(c)}>
                        💳 Enroll Now
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
