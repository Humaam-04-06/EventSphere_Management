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
  faSun,
  faMoon,
} from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '@/lib/theme';
import { getDashboardPathForRole, useAuthSession } from '@/lib/auth';

export default function DockNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggle } = useTheme();
  const { authenticated, user } = useAuthSession();

  const portalTarget = authenticated && user ? getDashboardPathForRole(user.role) : '/login';

  // Multi-Page Routes for the MERN Stack EventSphere Architecture
  const navPages = [
    { id: 'home', label: 'Home', icon: faHouse, path: '/' },
    { id: 'expos', label: 'Expos & Summits', icon: faCompass, path: '/expos' },
    { id: 'floorplan', label: 'Floor Plan', icon: faLayerGroup, path: '/floor-plan' },
    { id: 'passports', label: 'Passports & Badges', icon: faIdBadge, path: '/passports' },
    { id: 'exhibitors', label: 'Exhibitor Hub', icon: faStore, path: '/exhibitors' },
    { id: 'schedule', label: 'Schedule', icon: faClock, path: '/schedule' },
    { id: 'security', label: 'Security OS', icon: faShieldHalved, path: '/security' },
    {
      id: 'dashboards',
      label: authenticated ? 'My Dashboard' : 'Sign In / Portal',
      icon: faGaugeHigh,
      path: portalTarget,
      matchPrefix: '/dashboard',
    },
  ];

  const handlePageClick = (path) => {
    navigate(path);
  };

  return (
    <div className="fixed bottom-2.5 sm:bottom-6 left-0 right-0 z-50 flex items-center justify-center pointer-events-none px-2 sm:px-4">
      <div className="pointer-events-auto max-w-[98vw] overflow-x-auto no-scrollbar">
        <Dock
          className="bg-app/65 backdrop-blur-2xl border border-subtle hover:border-subtle p-1.5 sm:p-2 rounded-xl sm:rounded-2xl shadow-[0_16px_48px_rgb(var(--rgb-text-primary)/0.09),inset_0_1px_0_0_var(--glass-specular)] flex items-center gap-1 sm:gap-1.5 transition-all duration-300"
          panelHeight={48}
          magnification={60}
          distance={100}
        >
          {navPages.map((page) => {
            const prefix = page.matchPrefix || page.path;
            const isActive =
              prefix === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(prefix);

            return (
              <DockItem
                key={page.id}
                onClick={() => handlePageClick(page.path)}
                className={`group cursor-pointer rounded-lg sm:rounded-xl hover:bg-ink-primary/[0.09] active:bg-ink-primary/[0.09] transition-colors p-1 sm:p-2 ${
                  isActive ? 'bg-ink-primary/[0.09] border border-brand/40' : ''
                }`}
              >
                <DockLabel className="hidden sm:block bg-sidebar/90 backdrop-blur-2xl text-ink-primary border border-subtle text-xs font-medium px-2.5 py-1 rounded-lg shadow-2xl font-sans whitespace-nowrap">
                  {page.label}
                </DockLabel>
                <DockIcon
                  className={`flex items-center justify-center transition-colors ${
                    isActive ? 'text-brand-deep' : 'text-ink-secondary group-hover:text-brand-deep'
                  }`}
                >
                  <FontAwesomeIcon icon={page.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
                </DockIcon>
              </DockItem>
            );
          })}

          <div className="w-px h-6 bg-subtle mx-0.5 shrink-0" />

          <DockItem
            onClick={toggle}
            className="group cursor-pointer rounded-lg sm:rounded-xl hover:bg-ink-primary/[0.09] active:bg-ink-primary/[0.09] transition-colors p-1 sm:p-2"
          >
            <DockLabel className="hidden sm:block bg-sidebar/90 backdrop-blur-2xl text-ink-primary border border-subtle text-xs font-medium px-2.5 py-1 rounded-lg shadow-2xl font-sans whitespace-nowrap">
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </DockLabel>
            <DockIcon
              className={`flex items-center justify-center transition-colors ${
                isDark ? 'text-camel group-hover:text-brand-deep' : 'text-brand-deep group-hover:text-bronze-ink'
              }`}
            >
              <FontAwesomeIcon icon={isDark ? faSun : faMoon} className="w-4 h-4 sm:w-5 sm:h-5" />
            </DockIcon>
          </DockItem>
        </Dock>
      </div>
    </div>
  );
}
