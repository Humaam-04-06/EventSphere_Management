import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Dock,
  DockItem,
  DockLabel,
  DockIcon,
} from '@/components/motion-primitives/dock';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse,
  faCompass,
  faLayerGroup,
  faIdBadge,
  faStore,
  faClock,
  faShieldHalved,
  faGaugeHigh,
} from '@fortawesome/free-solid-svg-icons';

export default function DockNavbar() {
  const location = useLocation();
  const navigate = useNavigate();

  // Multi-Page Routes for the MERN Stack EventSphere Architecture
  const navPages = [
    { id: 'home', label: 'Home', icon: faHouse, path: '/' },
    { id: 'expos', label: 'Expos & Summits', icon: faCompass, path: '/expos' },
    { id: 'floorplan', label: 'Floor Plan', icon: faLayerGroup, path: '/floor-plan' },
    { id: 'passports', label: 'Passports & Badges', icon: faIdBadge, path: '/passports' },
    { id: 'exhibitors', label: 'Exhibitor Hub', icon: faStore, path: '/exhibitors' },
    { id: 'schedule', label: 'Schedule', icon: faClock, path: '/schedule' },
    { id: 'security', label: 'Security OS', icon: faShieldHalved, path: '/security' },
    { id: 'dashboards', label: 'Portals & Dashboards', icon: faGaugeHigh, path: '/dashboard/organizer' },
  ];

  const handlePageClick = (path) => {
    navigate(path);
  };

  return (
    <div className="fixed bottom-2.5 sm:bottom-6 left-0 right-0 z-50 flex items-center justify-center pointer-events-none px-2 sm:px-4">
      <div className="pointer-events-auto max-w-[98vw] overflow-x-auto no-scrollbar">
        <Dock
          className="bg-[#141517]/45 backdrop-blur-2xl border border-white/[0.12] hover:border-white/[0.2] p-1.5 sm:p-2 rounded-xl sm:rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.18)] flex items-center gap-1 sm:gap-1.5 transition-all duration-300"
          panelHeight={48}
          magnification={60}
          distance={100}
        >
          {navPages.map((page) => {
            const isActive =
              page.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(page.path);

            return (
              <DockItem
                key={page.id}
                onClick={() => handlePageClick(page.path)}
                className={`group cursor-pointer rounded-lg sm:rounded-xl hover:bg-white/[0.08] active:bg-white/[0.14] transition-colors p-1 sm:p-2 ${
                  isActive ? 'bg-white/[0.12] border border-[#c86142]/40' : ''
                }`}
              >
                <DockLabel className="hidden sm:block bg-[#16181b]/90 backdrop-blur-2xl text-[#f4f1eb] border border-white/[0.12] text-xs font-medium px-2.5 py-1 rounded-lg shadow-2xl font-mono whitespace-nowrap">
                  {page.label}
                </DockLabel>
                <DockIcon
                  className={`flex items-center justify-center transition-colors ${
                    isActive ? 'text-[#c86142]' : 'text-[#a19d95] group-hover:text-[#c86142]'
                  }`}
                >
                  <FontAwesomeIcon icon={page.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
                </DockIcon>
              </DockItem>
            );
          })}
        </Dock>
      </div>
    </div>
  );
}
