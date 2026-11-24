import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import VenomButton from '../originkit/ui/venom-button';

export default function TopHeader() {
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-3 sm:px-6 md:px-12 py-2.5 sm:py-4 pointer-events-none backdrop-blur-sm sm:backdrop-blur-none bg-[#141517]/60 sm:bg-transparent border-b border-[#30343a]/40 sm:border-b-0 transition-all">
      {/* Top Left: Website Name / Brand */}
      <Link
        to="/"
        className="flex items-center gap-2 sm:gap-3 pointer-events-auto cursor-pointer select-none group"
      >
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center font-bold text-[#f4f1eb] shadow-md shadow-black/40 group-hover:border-[#c86142] transition-colors shrink-0">
          <span className="text-[#c86142] font-mono text-base sm:text-xl font-bold">E</span>
        </div>
        <div className="flex flex-col">
          <span className="text-base sm:text-xl md:text-2xl font-bold tracking-tight text-[#f4f1eb] flex items-center gap-1 font-display leading-tight">
            EventSphere
            <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#c86142] animate-pulse"></span>
          </span>
          <span className="hidden xs:block text-[9px] sm:text-[10px] tracking-widest uppercase font-semibold text-[#a19d95] font-mono -mt-0.5">
            Expo Management OS
          </span>
        </div>
      </Link>

      {/* Top Right: Dashboard Portal + Sign In + Book a Booth Venom Button */}
      <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 pointer-events-auto">
        <Link
          to="/dashboard/organizer"
          className="hidden xs:inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#c86142] hover:text-white px-2.5 py-1 rounded-lg border border-[#c86142]/40 hover:bg-[#c86142]/20 transition-all cursor-pointer select-none whitespace-nowrap"
        >
          <span>Portals OS</span>
        </Link>

        <Link
          to="/login"
          className="text-xs sm:text-sm font-medium text-[#a19d95] hover:text-[#f4f1eb] px-2 sm:px-3 py-1.5 rounded-lg transition-colors cursor-pointer select-none whitespace-nowrap"
        >
          Sign In
        </Link>

        {/* Originkit Venom Button for 'Book a Booth' (Terracotta Symbiote Liquid Pill) */}
        <div className="relative inline-flex items-center justify-center w-[125px] xs:w-[135px] sm:w-[155px] h-[36px] sm:h-[40px]">
          <VenomButton
            label="Book a Booth →"
            size={36}
            font={{ fontSize: 12, fontWeight: 600, letterSpacing: '-0.01em' }}
            gooColor="#c86142"
            textColor="#f4f1eb"
            background="transparent"
            cursor="glove"
            reach={65}
            strands={6}
            autoplay={false}
            advanced={{ sense: 95, reach: 65 }}
            onClick={() => {
              navigate('/floor-plan');
            }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '210px',
              height: '120px',
              minWidth: 0,
              minHeight: 0,
              background: 'transparent',
              overflow: 'visible',
              pointerEvents: 'auto',
            }}
          />
        </div>
      </div>
    </header>
  );
}
