import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import TopHeader from './components/navigation/TopHeader';
import DockNavbar from './components/navigation/DockNavbar';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/common/ProtectedRoute';
import { getDashboardPathForRole, useAuthSession } from './lib/auth';
import { initLenisSmoothScroll } from './lib/smoothScroll';
import { getDevicePerformanceProfile } from './lib/performance';

// Route-level code splitting so low-spec PCs, laptops, and phones never parse 2.4MB upfront
const HomePage = lazy(() => import('./pages/HomePage'));
const ExposPage = lazy(() => import('./pages/ExposPage'));
const FloorPlanPage = lazy(() => import('./pages/FloorPlanPage'));
const PassportsPage = lazy(() => import('./pages/PassportsPage'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const ExhibitorsPage = lazy(() => import('./pages/ExhibitorsPage'));
const SecurityPage = lazy(() => import('./pages/SecurityPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));

// Lazy Role-Based Portals & Dashboards
const OrganizerDashboard = lazy(() => import('./pages/dashboard/OrganizerDashboard'));
const ExhibitorDashboard = lazy(() => import('./pages/dashboard/ExhibitorDashboard'));
const AttendeeDashboard = lazy(() => import('./pages/dashboard/AttendeeDashboard'));

// Lazy Footer & Chatbot so below-the-fold / overlay features don't block first paint
const FooterSection = lazy(() => import('./components/sections/FooterSection'));
const EventSphereChatbot = lazy(() => import('./components/chat/EventSphereChatbot'));

function RouteLoadingFallback() {
  return (
    <div className="min-h-screen w-full bg-app flex items-center justify-center p-6">
      <div className="rounded-2xl border border-subtle bg-sidebar px-5 py-3.5 text-xs font-medium text-ink-secondary shadow-xl flex items-center gap-3">
        <span className="h-2.5 w-2.5 rounded-full bg-brand animate-pulse" />
        <span>Loading view...</span>
      </div>
    </div>
  );
}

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
  const perf = getDevicePerformanceProfile();

  useEffect(() => {
    return initLenisSmoothScroll();
  }, []);

  return (
    <MotionConfig reducedMotion={perf.isLowSpec ? 'always' : 'user'}>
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

        {/* 2. Multi-Page Client Routing (Lazy Chunked) */}
        <main id="main-content" tabIndex={-1} className="w-full focus:outline-none">
          <Suspense fallback={<RouteLoadingFallback />}>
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
          </Suspense>
        </main>

        {/* Global Footer (Lazy loaded across public pages) */}
        {!isDashboard && (
          <Suspense fallback={null}>
            <FooterSection />
          </Suspense>
        )}

        {/* 3. Floating Apple-Style Magnification Dock (Shown on public pages; dashboards use the left sidebar) */}
        {!isDashboard && <DockNavbar />}

        {/* 4. Global Groq-Backed EventSphere AI Concierge */}
        <Suspense fallback={null}>
          <EventSphereChatbot />
        </Suspense>
      </div>
    </MotionConfig>
  );
}
