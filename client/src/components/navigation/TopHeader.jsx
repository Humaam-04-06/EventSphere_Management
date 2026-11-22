import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faShieldHalved } from '@fortawesome/free-solid-svg-icons';

export default function TopHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-5 pointer-events-none">
      {/* Top Left: Website Name */}
      <div className="flex items-center gap-3 pointer-events-auto cursor-pointer select-none group">
        <div className="w-10 h-10 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center font-bold text-[#f4f1eb] shadow-md shadow-black/40 group-hover:border-[#c86142] transition-colors">
          <span className="text-[#c86142] font-mono text-xl font-bold">E</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xl md:text-2xl font-bold tracking-tight text-[#f4f1eb] flex items-center gap-1 font-display">
            EventSphere
            <span className="inline-block w-2 h-2 rounded-full bg-[#c86142] animate-pulse"></span>
          </span>
          <span className="text-[10px] tracking-widest uppercase font-semibold text-[#a19d95] -mt-1 font-mono">
            Expo Management OS
          </span>
        </div>
      </div>

      {/* Top Right: Login & Sign Up CTA */}
      <div className="flex items-center gap-4 pointer-events-auto">
        <a
          href="#login"
          className="text-xs md:text-sm font-medium text-[#a19d95] hover:text-[#f4f1eb] px-3 py-2 rounded-lg transition-colors cursor-pointer select-none"
        >
          Sign In
        </a>

        <a
          href="#register"
          className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs md:text-sm font-semibold text-[#f4f1eb] bg-[#c86142] hover:bg-[#b85437] transition-all shadow-lg shadow-[#c86142]/20 active:scale-95 cursor-pointer select-none border border-[#d87253]/30"
        >
          <span>Book a Booth</span>
          <FontAwesomeIcon
            icon={faArrowRight}
            className="w-3 h-3 transition-transform group-hover:translate-x-0.5"
          />
        </a>
      </div>
    </header>
  );
}
