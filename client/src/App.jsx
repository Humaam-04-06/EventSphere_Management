import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import TopHeader from './components/navigation/TopHeader';
import DockNavbar from './components/navigation/DockNavbar';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/common/ProtectedRoute';
import { getDashboardPathForRole, useAuthSession } from './lib/auth';

// Dedicated MERN Multi-Page Architecture
import HomePage from './pages/HomePage';
import ExposPage from './pages/ExposPage';
import FloorPlanPage from './pages/FloorPlanPage';
import PassportsPage from './pages/PassportsPage';
import SchedulePage from './pages/SchedulePage';
import ExhibitorsPage from './pages/ExhibitorsPage';
import SecurityPage from './pages/SecurityPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Role-Based Portals & Dashboards (Phase 3)
import OrganizerDashboard from './pages/dashboard/OrganizerDashboard';
import ExhibitorDashboard from './pages/dashboard/ExhibitorDashboard';
import AttendeeDashboard from './pages/dashboard/AttendeeDashboard';

// Global Footer Section with Originkit Morphing Glyph Cloud ("EventSpahre")
import FooterSection from './components/sections/FooterSection';

function DashboardRedirect() {
  const { authenticated, resolved, user } = useAuthSession();
  if (!resolved) {
    return (
      <div className="min-h-screen w-full bg-app flex items-center justify-center p-6">
        <div className="rounded-2xl border border-subtle bg-sidebar px-5 py-4 text-xs font-medium text-ink-secondary shadow-xl flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-brand animate-pulse" />
          <span>Loading portal...</span>
        </div>
      </div>
    );
  }
  if (!authenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getDashboardPathForRole(user.role)} replace />;
}

export default function App() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full bg-app text-ink-primary overflow-x-clip selection:bg-brand selection:text-on-brand">
        {/* Skip to Main Content (WCAG 2.4.1 Bypass Blocks) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand focus:text-on-brand focus:text-xs focus:font-semibold focus:shadow-xl focus:outline-none"
        >
          Skip to main content
        </a>

        {/* Scroll to Top on Route Navigation */}
        <ScrollToTop />

        {/* 1. Fixed Top Header (Visible on public pages, hidden inside dedicated dashboard layout) */}
        {!isDashboard && <TopHeader />}

        {/* 2. Multi-Page Client Routing */}
        <main id="main-content" tabIndex={-1} className="w-full focus:outline-none">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/expos" element={<ExposPage />} />
            <Route path="/floor-plan" element={<FloorPlanPage />} />
            <Route path="/passports" element={<PassportsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/exhibitors" element={<ExhibitorsPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected Role-Based Portals */}
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route
              path="/dashboard/organizer"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <OrganizerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/exhibitor"
              element={
                <ProtectedRoute allowedRoles={['exhibitor']}>
                  <ExhibitorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/attendee"
              element={
                <ProtectedRoute allowedRoles={['attendee']}>
                  <AttendeeDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Global Footer (Rendered across all public pages, omitted on dedicated dashboard layout) */}
        {!isDashboard && <FooterSection />}

        {/* 3. Floating Apple-Style Magnification Dock (Shown on public pages; dashboards use the left sidebar) */}
        {!isDashboard && <DockNavbar />}
      </div>
    </MotionConfig>
  );
}
