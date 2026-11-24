import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TopHeader from './components/navigation/TopHeader';
import DockNavbar from './components/navigation/DockNavbar';
import ScrollToTop from './components/common/ScrollToTop';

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

export default function App() {
  return (
    <div className="relative min-h-screen w-full bg-[#141517] text-[#f4f1eb] overflow-x-hidden selection:bg-[#c86142] selection:text-white">
      {/* Scroll to Top on Route Navigation */}
      <ScrollToTop />

      {/* 1. Fixed Top Header (Brand at Left, Sign In + Venom 'Book a Booth' at Right) */}
      <TopHeader />

      {/* 2. Multi-Page Client Routing */}
      <main className="w-full">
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* 3. Floating Apple-Style Magnification Dock (Navigation Links, Mobile-Optimized) */}
      <DockNavbar />
    </div>
  );
}
