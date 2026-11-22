import React from 'react';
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
  faStore,
  faClock,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';

export default function DockNavbar({ activeSection, onNavigate }) {
  const items = [
    { id: 'home', label: 'Home', icon: faHouse, href: '#home' },
    { id: 'expos', label: 'Expos & Summits', icon: faCompass, href: '#expos' },
    { id: 'floorplan', label: 'Floor Plan', icon: faLayerGroup, href: '#floorplan' },
    { id: 'exhibitors', label: 'Exhibitor Hub', icon: faStore, href: '#exhibitors' },
    { id: 'schedule', label: 'Schedule', icon: faClock, href: '#schedule' },
    { id: 'security', label: 'Security OS', icon: faShieldHalved, href: '#security' },
  ];

  return (
    <div className="fixed bottom-2.5 sm:bottom-6 left-0 right-0 z-50 flex items-center justify-center pointer-events-none px-2 sm:px-4">
      <div className="pointer-events-auto max-w-[98vw] overflow-x-auto no-scrollbar">
        <Dock
          className="bg-[#1a1c1e]/90 backdrop-blur-xl border border-[#30343a] p-1.5 sm:p-2 rounded-xl sm:rounded-2xl shadow-2xl shadow-black/80 flex items-center gap-1 sm:gap-1.5"
          panelHeight={48}
          magnification={60}
          distance={100}
        >
          {items.map((item) => (
            <DockItem
              key={item.id}
              onClick={() => {
                if (onNavigate) onNavigate(item.id);
                const el = document.querySelector(item.href);
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group cursor-pointer rounded-lg sm:rounded-xl hover:bg-[#222428] transition-colors p-1 sm:p-2"
            >
              <DockLabel className="hidden sm:block bg-[#222428] text-[#f4f1eb] border border-[#30343a] text-xs font-medium px-2.5 py-1 rounded-lg shadow-lg font-mono">
                {item.label}
              </DockLabel>
              <DockIcon className="flex items-center justify-center text-[#a19d95] group-hover:text-[#c86142] transition-colors">
                <FontAwesomeIcon icon={item.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
              </DockIcon>
            </DockItem>
          ))}
        </Dock>
      </div>
    </div>
  );
}
