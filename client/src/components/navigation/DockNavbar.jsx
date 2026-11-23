import React from 'react';
import {
  Dock,
  DockItem,
  DockLabel,
  DockIcon,
} from '@/components/motion-primitives/dock';
import { LiquidGlass } from '@/components/ui/liquid-glass';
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
        <LiquidGlass
          radius={24}
          scale={38}
          aberration={10}
          bevelDepth={20}
          frost={0.35}
          tint={0.08}
          className="rounded-xl sm:rounded-2xl border border-white/[0.15] shadow-[0_16px_48px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.25)]"
          style={{
            backgroundColor: "rgba(20, 21, 23, 0.45)",
          }}
        >
          <Dock
            className="bg-transparent border-0 p-1.5 sm:p-2 flex items-center gap-1 sm:gap-1.5"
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
                className="group cursor-pointer rounded-lg sm:rounded-xl hover:bg-white/[0.1] active:bg-white/[0.15] transition-colors p-1 sm:p-2"
              >
                <DockLabel className="hidden sm:block bg-[#16181b]/85 backdrop-blur-2xl text-[#f4f1eb] border border-white/[0.12] text-xs font-medium px-2.5 py-1 rounded-lg shadow-2xl font-mono">
                  {item.label}
                </DockLabel>
                <DockIcon className="flex items-center justify-center text-[#a19d95] group-hover:text-[#c86142] transition-colors">
                  <FontAwesomeIcon icon={item.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
                </DockIcon>
              </DockItem>
            ))}
          </Dock>
        </LiquidGlass>
      </div>
    </div>
  );
}
