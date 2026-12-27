import React from 'react';

export function SkeletonBox({ width = '100%', height = '16px', radius = '8px', style = {} }) {
  return (
    <div
      className="skillora-skeleton"
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}

export function CourseGridSkeleton({ count = 8 }) {
  return (
    <div className="skillora-grid-4" aria-label="Loading courses">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skillora-course-card" style={{ padding: 0 }}>
          <SkeletonBox height="170px" radius="0" />
          <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <SkeletonBox width="40%" height="12px" />
            <SkeletonBox width="90%" height="18px" />
            <SkeletonBox width="60%" height="14px" />
            <SkeletonBox width="100%" height="38px" radius="8px" style={{ marginTop: '8px' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CategoryGridSkeleton({ count = 8 }) {
  return (
    <div className="skillora-grid-4" aria-label="Loading categories">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skillora-cat-detail-card" style={{ gap: '12px' }}>
          <SkeletonBox width="42px" height="42px" radius="10px" />
          <SkeletonBox width="65%" height="18px" />
          <SkeletonBox width="100%" height="14px" />
          <SkeletonBox width="80%" height="14px" />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
            <SkeletonBox width="68px" height="14px" />
            <SkeletonBox width="82px" height="30px" radius="6px" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function InstructorGridSkeleton({ count = 4 }) {
  return (
    <div className="skillora-grid-4" aria-label="Loading instructors">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skillora-instructor-card" style={{ gap: '10px' }}>
          <SkeletonBox width="80px" height="80px" radius="50%" />
          <SkeletonBox width="60%" height="18px" />
          <SkeletonBox width="45%" height="13px" />
          <SkeletonBox width="90%" height="14px" />
          <SkeletonBox width="100%" height="34px" radius="8px" style={{ marginTop: '8px' }} />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} aria-label="Loading dashboard">
      <div className="skillora-grid-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <SkeletonBox width="36px" height="36px" radius="8px" />
            <SkeletonBox width="45%" height="28px" />
            <SkeletonBox width="65%" height="14px" />
          </div>
        ))}
      </div>
      <div className="stat-card">
        <SkeletonBox width="100%" height="64px" radius="8px" />
      </div>
      <div className="skillora-split-cta">
        <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <SkeletonBox width="40%" height="18px" />
          <SkeletonBox width="100%" height="44px" />
          <SkeletonBox width="100%" height="44px" />
          <SkeletonBox width="100%" height="44px" />
        </div>
        <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <SkeletonBox width="45%" height="18px" />
          <SkeletonBox width="100%" height="24px" />
          <SkeletonBox width="100%" height="24px" />
          <SkeletonBox width="100%" height="24px" />
        </div>
      </div>
    </div>
  );
}
