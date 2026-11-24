import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faShieldHalved,
  faStore,
  faIdBadge,
  faRightFromBracket,
  faArrowLeft,
  faCircleCheck,
  faBolt,
  faBell,
  faUser,
  faCompass,
} from '@fortawesome/free-solid-svg-icons';
import api from '../../lib/api';

export default function DashboardLayout({ activeRole, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eventsphere_user')) || {
        name: 'Admin Director',
        email: 'admin@eventsphere.io',
        role: 'admin',
        company: 'EventSphere Management Inc.',
      };
    } catch {
      return {
        name: 'Admin Director',
        email: 'admin@eventsphere.io',
        role: 'admin',
        company: 'EventSphere Management Inc.',
      };
    }
  });

  const [serverOnline, setServerOnline] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api.checkHealth().then((res) => {
      if (isMounted) {
        setServerOnline(res.status === 'online');
      }
    });
    return () => { isMounted = false; };
  }, []);

  const handleRoleSwitch = (newRole) => {
    const updatedUser = {
      ...user,
      role: newRole === 'organizer' ? 'admin' : newRole,
      name:
        newRole === 'organizer'
          ? 'EventSphere Executive'
          : newRole === 'exhibitor'
          ? 'Marcus Sterling'
          : 'Dr. Elena Vance',
      company:
        newRole === 'organizer'
          ? 'EventSphere Management OS'
          : newRole === 'exhibitor'
          ? 'NVIDIA Robotics Labs'
          : 'DeepTech Ventures',
    };
    setUser(updatedUser);
    localStorage.setItem('eventsphere_user', JSON.stringify(updatedUser));
    navigate(`/dashboard/${newRole}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('eventsphere_token');
    localStorage.removeItem('eventsphere_user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] flex flex-col font-sans selection:bg-[#c86142] selection:text-white">
      {/* Ambient background glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[350px] bg-[#c86142]/10 blur-[180px] pointer-events-none rounded-full" />

      {/* Top Executive Dashboard Navigation */}
      <header className="sticky top-0 z-40 w-full bg-[#181a1e]/90 backdrop-blur-xl border-b border-[#30343a] px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Brand & Portal Name */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center font-bold text-[#f4f1eb] shadow-md group-hover:border-[#c86142] transition-colors shrink-0">
              <span className="text-[#c86142] font-mono text-base font-bold">E</span>
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-white flex items-center gap-1.5 font-display leading-none">
                EventSphere
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#c86142]/20 text-[#c86142] border border-[#c86142]/40 font-semibold">
                  OS v4.8
                </span>
              </span>
              <span className="text-[10px] tracking-wider uppercase font-semibold text-[#a19d95] font-mono mt-0.5">
                Enterprise Mission Control
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Role Switcher Pills (Toggle between Organizer, Exhibitor, Attendee) */}
        <div className="flex items-center gap-1.5 bg-[#141517] p-1.5 rounded-2xl border border-[#30343a] shadow-inner">
          <button
            type="button"
            onClick={() => handleRoleSwitch('organizer')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              activeRole === 'organizer'
                ? 'bg-[#c86142] text-white shadow-md shadow-[#c86142]/30 font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faShieldHalved} className="w-3 h-3" />
            <span>Organizer / Admin</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSwitch('exhibitor')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              activeRole === 'exhibitor'
                ? 'bg-[#16a34a] text-white shadow-md shadow-[#16a34a]/30 font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faStore} className="w-3 h-3" />
            <span>Exhibitor Portal</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSwitch('attendee')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              activeRole === 'attendee'
                ? 'bg-[#0ea5e9] text-white shadow-md shadow-[#0ea5e9]/30 font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faIdBadge} className="w-3 h-3" />
            <span>Attendee Portal</span>
          </button>
        </div>

        {/* Right: Telemetry Status, User Badge & Logout */}
        <div className="flex items-center gap-3">
          {/* Edge Server Status */}
          <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#141517] border border-[#30343a] text-[11px] font-mono text-[#a19d95]">
            <span className={`w-2 h-2 rounded-full ${serverOnline ? 'bg-[#16a34a] animate-pulse' : 'bg-[#eab308]'}`} />
            <span>{serverOnline ? 'Node API Online' : 'Edge Fallback'}</span>
          </div>

          {/* User Profile Capsule */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[#222428] border border-[#30343a]">
            <div className="w-6 h-6 rounded-lg bg-[#c86142]/20 border border-[#c86142]/40 flex items-center justify-center text-[10px] font-bold text-[#c86142]">
              {user.name ? user.name[0] : 'U'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-medium text-white leading-tight">{user.name}</span>
              <span className="text-[10px] text-[#a19d95] font-mono leading-none">{user.company}</span>
            </div>
          </div>

          {/* Back to Public Site */}
          <Link
            to="/"
            title="Return to Public Site"
            className="p-2 rounded-xl bg-[#222428] border border-[#30343a] text-[#a19d95] hover:text-white hover:border-[#c86142] transition-colors cursor-pointer text-xs"
          >
            <FontAwesomeIcon icon={faCompass} className="w-3.5 h-3.5" />
          </Link>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-xl bg-[#222428] border border-[#30343a] text-[#a19d95] hover:text-[#dc2626] hover:border-[#dc2626]/40 transition-colors cursor-pointer text-xs"
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        {children}
      </main>
    </div>
  );
}
