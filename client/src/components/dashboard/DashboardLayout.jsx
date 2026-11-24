import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import {
  IconShieldCheck,
  IconBuildingStore,
  IconIdBadge2,
  IconCompass,
  IconMap2,
  IconCalendarEvent,
  IconActivityHeartbeat,
  IconHome,
  IconArrowLeft,
} from '@tabler/icons-react';
import { Sidebar, SidebarBody, SidebarLink } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import api from '../../lib/api';

const ROLE_META = {
  organizer: {
    label: 'Organizer Command',
    shortLabel: 'Organizer / Admin',
    accentText: 'text-[#c86142]',
    badgeClass: 'bg-[#c86142]/15 text-[#c86142] border-[#c86142]/30',
  },
  exhibitor: {
    label: 'Exhibitor Portal',
    shortLabel: 'Exhibitor Partner',
    accentText: 'text-[#16a34a]',
    badgeClass: 'bg-[#16a34a]/15 text-[#16a34a] border-[#16a34a]/30',
  },
  attendee: {
    label: 'Attendee Passport',
    shortLabel: 'VIP Delegate',
    accentText: 'text-[#0ea5e9]',
    badgeClass: 'bg-[#0ea5e9]/15 text-[#0ea5e9] border-[#0ea5e9]/30',
  },
};

export default function DashboardLayout({ activeRole = 'organizer', children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const workspaceRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [serverOnline, setServerOnline] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);

  useEffect(() => {
    if (workspaceRef.current) {
      workspaceRef.current.scrollTop = 0;
    }
  }, [pathname]);

  const [user, setUser] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('eventsphere_user')) || {
          name: 'Admin Director',
          email: 'admin@eventsphere.io',
          role: 'admin',
          company: 'EventSphere Management Inc.',
        }
      );
    } catch {
      return {
        name: 'Admin Director',
        email: 'admin@eventsphere.io',
        role: 'admin',
        company: 'EventSphere Management Inc.',
      };
    }
  });

  const DEMO_CREDENTIALS = {
    organizer: { email: 'admin@eventsphere.io', password: 'adminPassword123!' },
    exhibitor: { email: 'marcus@nvidia-robotics.com', password: 'exhibitorPassword123!' },
    attendee: { email: 'elena.vance@deeptech.io', password: 'attendeePassword123!' },
  };

  useEffect(() => {
    let isMounted = true;
    api.checkHealth().then((res) => {
      if (isMounted) {
        setServerOnline(res.status === 'online');
        setDbConnected(Boolean(res.database?.connected));
      }
    });

    // Ensure showcase/demo sessions obtain a real server-signed JWT when unauthenticated
    const existingToken = localStorage.getItem('eventsphere_token');
    if (!existingToken || existingToken === 'mock_jwt_token_fallback') {
      const creds = DEMO_CREDENTIALS[activeRole] || DEMO_CREDENTIALS.organizer;
      api.auth
        .login(creds)
        .then((res) => {
          if (isMounted && res?.token) {
            localStorage.setItem('eventsphere_token', res.token);
            localStorage.setItem('eventsphere_user', JSON.stringify(res.user));
            setUser(res.user);
          }
        })
        .catch(() => {});
    }
    return () => {
      isMounted = false;
    };
  }, [activeRole]);

  const handleRoleSwitch = async (newRole) => {
    const creds = DEMO_CREDENTIALS[newRole] || DEMO_CREDENTIALS.organizer;
    try {
      const res = await api.auth.login(creds);
      if (res?.token) {
        localStorage.setItem('eventsphere_token', res.token);
        localStorage.setItem('eventsphere_user', JSON.stringify(res.user));
        setUser(res.user);
        setOpen(false);
        navigate(`/dashboard/${newRole}`);
        return;
      }
    } catch {}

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
    setOpen(false);
    navigate(`/dashboard/${newRole}`);
  };

  const handleNavigate = (path) => {
    setOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem('eventsphere_token');
    localStorage.removeItem('eventsphere_user');
    setOpen(false);
    navigate('/login');
  };

  const portalLinks = [
    {
      id: 'organizer',
      label: 'Organizer Command',
      href: '/dashboard/organizer',
      isActive: activeRole === 'organizer',
      icon: (
        <IconShieldCheck
          className={cn(
            'h-5 w-5 shrink-0 transition-colors',
            activeRole === 'organizer'
              ? 'text-[#c86142]'
              : 'text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-[#c86142]'
          )}
        />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleRoleSwitch('organizer');
      },
    },
    {
      id: 'exhibitor',
      label: 'Exhibitor Portal',
      href: '/dashboard/exhibitor',
      isActive: activeRole === 'exhibitor',
      icon: (
        <IconBuildingStore
          className={cn(
            'h-5 w-5 shrink-0 transition-colors',
            activeRole === 'exhibitor'
              ? 'text-[#16a34a]'
              : 'text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-[#16a34a]'
          )}
        />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleRoleSwitch('exhibitor');
      },
    },
    {
      id: 'attendee',
      label: 'Attendee Passport',
      href: '/dashboard/attendee',
      isActive: activeRole === 'attendee',
      icon: (
        <IconIdBadge2
          className={cn(
            'h-5 w-5 shrink-0 transition-colors',
            activeRole === 'attendee'
              ? 'text-[#0ea5e9]'
              : 'text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-[#0ea5e9]'
          )}
        />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleRoleSwitch('attendee');
      },
    },
  ];

  const moduleLinks = [
    {
      label: '2D Floor Plan',
      href: '/floor-plan',
      icon: (
        <IconMap2 className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-[#c86142] transition-colors" />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleNavigate('/floor-plan');
      },
    },
    {
      label: 'Expos & Summits',
      href: '/expos',
      icon: (
        <IconCompass className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-[#c86142] transition-colors" />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleNavigate('/expos');
      },
    },
    {
      label: 'Track Schedule',
      href: '/schedule',
      icon: (
        <IconCalendarEvent className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-[#c86142] transition-colors" />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleNavigate('/schedule');
      },
    },
    {
      label: 'Security Telemetry',
      href: '/security',
      icon: (
        <IconActivityHeartbeat className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-[#16a34a] transition-colors" />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleNavigate('/security');
      },
    },
  ];

  const systemLinks = [
    {
      label: 'Public Home',
      href: '/',
      icon: (
        <IconHome className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-white transition-colors" />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleNavigate('/');
      },
    },
    {
      label: 'Sign Out',
      href: '/login',
      icon: (
        <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-300 group-hover/sidebar:text-red-400 transition-colors" />
      ),
      onClick: (e) => {
        e.preventDefault();
        handleLogout();
      },
    },
  ];

  const currentRoleMeta = ROLE_META[activeRole] || ROLE_META.organizer;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          'mx-auto flex w-full flex-1 flex-col overflow-hidden bg-neutral-100 md:flex-row dark:bg-neutral-800',
          'h-screen font-sans selection:bg-[#c86142] selection:text-white'
        )}
      >
        <Sidebar open={open} setOpen={setOpen}>
          <SidebarBody className="justify-between gap-6 border-r border-neutral-200 dark:border-neutral-700/80 bg-neutral-100 dark:bg-neutral-800">
            <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto no-scrollbar">
              {open ? (
                <DashboardLogo onClick={() => handleNavigate('/')} />
              ) : (
                <DashboardLogoIcon onClick={() => handleNavigate('/')} />
              )}

              {/* Role Portal Switcher Links */}
              <div className="mt-8 flex flex-col gap-1.5">
                {portalLinks.map((link) => (
                  <SidebarLink
                    key={link.id}
                    link={link}
                    onClick={link.onClick}
                    className={cn(
                      link.isActive &&
                        'font-semibold [&>span]:text-neutral-900 dark:[&>span]:text-white'
                    )}
                  />
                ))}
              </div>

              {/* Module Links Divider */}
              <div className="my-4 border-t border-neutral-300/70 dark:border-neutral-700" />

              {/* EventSphere Modules */}
              <div className="flex flex-col gap-1.5">
                {moduleLinks.map((link, idx) => (
                  <SidebarLink
                    key={`module-${idx}`}
                    link={link}
                    onClick={link.onClick}
                  />
                ))}
              </div>

              {/* System Controls Divider */}
              <div className="my-4 border-t border-neutral-300/70 dark:border-neutral-700" />

              <div className="flex flex-col gap-1.5">
                {systemLinks.map((link, idx) => (
                  <SidebarLink
                    key={`sys-${idx}`}
                    link={link}
                    onClick={link.onClick}
                  />
                ))}
              </div>
            </div>

            {/* Bottom: Live Node Status & Active User Capsule */}
            <div className="flex flex-col gap-2 pt-2 border-t border-neutral-300/70 dark:border-neutral-700/80">
              {open && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-between px-1 py-1 text-[10px] font-mono text-neutral-600 dark:text-neutral-400"
                >
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        serverOnline ? 'bg-[#16a34a] animate-pulse' : 'bg-[#eab308]'
                      }`}
                    />
                    {serverOnline ? 'Node API Online' : 'Edge Fallback'}
                  </span>
                  <span className="text-[#c86142]">OS v4.8</span>
                </motion.div>
              )}

              <SidebarLink
                link={{
                  label: user?.name || 'EventSphere Executive',
                  href: '#profile',
                  icon: (
                    <div className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-[#c86142] to-[#8c3b24] flex items-center justify-center text-white font-mono text-xs font-bold shadow-md border border-white/15">
                      {user?.name ? user.name[0].toUpperCase() : 'E'}
                    </div>
                  ),
                }}
                onClick={(e) => {
                  e.preventDefault();
                }}
              />
            </div>
          </SidebarBody>
        </Sidebar>

        {/* Main Workspace Panel matching Aceternity rounded-tl container */}
        <div className="flex flex-1 overflow-hidden">
          <div
            ref={workspaceRef}
            className="relative flex h-full w-full flex-1 flex-col overflow-y-auto overflow-x-hidden no-scrollbar rounded-tl-2xl border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-[#141517]"
          >
            {/* Ambient background glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[320px] overflow-hidden">
              <div className="mx-auto w-[900px] h-[320px] bg-[#c86142]/10 blur-[180px] rounded-full" />
            </div>

            {/* Compact Workspace Status Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 pt-4 pb-3 border-b border-neutral-200/70 dark:border-[#30343a]/70">
              <div className="flex items-center gap-2.5 text-xs font-mono">
                <span className="text-[#a19d95]">Mission Control</span>
                <span className="text-[#716d66]">/</span>
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full border text-[11px] font-semibold',
                    currentRoleMeta.badgeClass
                  )}
                >
                  {currentRoleMeta.label}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-[#1a1c1e] border border-neutral-200 dark:border-[#30343a] text-[11px] font-mono text-neutral-600 dark:text-[#a19d95]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      serverOnline ? 'bg-[#16a34a] animate-pulse' : 'bg-[#eab308]'
                    }`}
                  />
                  <span>{serverOnline ? 'Node API' : 'Offline'}</span>
                  <span className="text-[#716d66]">•</span>
                  <span className={dbConnected ? 'text-[#16a34a]' : 'text-[#f59e0b]'}>
                    {dbConnected ? 'MongoDB Live' : 'Hybrid Store'}
                  </span>
                </div>

                <Link
                  to="/"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-[#1a1c1e] hover:border-[#c86142] border border-neutral-200 dark:border-[#30343a] text-[11px] font-mono text-neutral-700 dark:text-[#a19d95] hover:text-[#c86142] transition-colors"
                >
                  <IconCompass className="w-3.5 h-3.5" />
                  <span>Public View</span>
                </Link>
              </div>
            </div>

            {/* Scrollable Dashboard Content (Bottom padded for Floating Dock) */}
            <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-32">
              {children}
            </main>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

const DashboardLogo = ({ onClick }) => {
  return (
    <a
      href="/"
      onClick={(e) => {
        e.preventDefault();
        if (onClick) onClick();
      }}
      className="relative z-20 flex items-center space-x-2.5 py-1 text-sm font-normal text-black dark:text-white cursor-pointer"
    >
      <div className="h-6 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-[#c86142] flex items-center justify-center text-white font-mono text-xs font-bold shadow-md shadow-[#c86142]/30">
        E
      </div>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-bold font-display whitespace-pre text-black dark:text-white flex items-center gap-1.5"
      >
        EventSphere
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#c86142]/20 text-[#c86142] border border-[#c86142]/30">
          OS
        </span>
      </motion.span>
    </a>
  );
};

const DashboardLogoIcon = ({ onClick }) => {
  return (
    <a
      href="/"
      onClick={(e) => {
        e.preventDefault();
        if (onClick) onClick();
      }}
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black dark:text-white cursor-pointer"
    >
      <div className="h-6 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-[#c86142] flex items-center justify-center text-white font-mono text-xs font-bold shadow-md shadow-[#c86142]/30">
        E
      </div>
    </a>
  );
};
