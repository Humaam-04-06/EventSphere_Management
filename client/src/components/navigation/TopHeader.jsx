import React from 'react';
import { Link } from 'react-router-dom';
import UserAvatarMenu from '../common/UserAvatarMenu';
import BrandLogoMark from '../common/BrandLogo';
import { useAuthSession } from '../../lib/auth';
import { prefetchRoute } from '../../lib/prefetch';

export default function TopHeader() {
  const { authenticated, user } = useAuthSession();
  const isAttendee = authenticated && user?.role === 'attendee';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-3 sm:px-6 md:px-12 py-2.5 sm:py-3.5 pointer-events-none bg-transparent transition-colors">
      {/* Top Left: Website Name / Brand */}
      <Link
        to="/"
        onMouseEnter={() => prefetchRoute('/')}
        onFocus={() => prefetchRoute('/')}
        className="flex items-center gap-2 sm:gap-3 pointer-events-auto cursor-pointer select-none group"
      >
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md shadow-ink-primary/10 group-hover:scale-[1.03] transition-transform shrink-0 overflow-hidden">
          <BrandLogoMark className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>
        <div className="flex flex-col [text-shadow:0_1px_8px_rgba(17,17,18,0.85)]">
          <span className="text-base sm:text-xl md:text-2xl font-bold tracking-tight text-ink-primary flex items-center gap-1 font-display leading-tight">
            EventSphere
            <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-brand animate-pulse"></span>
          </span>
          <span className="hidden xs:block text-[10px] tracking-widest uppercase font-semibold text-ink-secondary font-sans -mt-0.5">
            Expo Management OS
          </span>
        </div>
      </Link>

      {/* Top Right: Sign In / User Avatar + Book a Booth Venom Button */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3 pointer-events-auto">
        {authenticated ? (
          <UserAvatarMenu />
        ) : (
          <Link
            to="/login"
            onMouseEnter={() => prefetchRoute('/login')}
            onFocus={() => prefetchRoute('/login')}
            className="text-xs sm:text-sm font-medium text-ink-secondary hover:text-ink-primary px-2 sm:px-3 py-1.5 rounded-lg transition-colors cursor-pointer select-none whitespace-nowrap [text-shadow:0_1px_8px_rgba(17,17,18,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Sign In
          </Link>
        )}

        {/* Zero-overhead GPU-composited CTA Pill */}
        <Link
          to="/floor-plan"
          onMouseEnter={() => prefetchRoute('/floor-plan')}
          onFocus={() => prefetchRoute('/floor-plan')}
          className="inline-flex items-center justify-center px-3.5 sm:px-5 h-9 sm:h-10 rounded-full bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs sm:text-[13px] tracking-tight shadow-sm hover:shadow-[0_0_22px_rgba(210,255,0,0.3)] transition-[transform,background-color] duration-200 hover:scale-[1.02] active:scale-95 whitespace-nowrap border border-brand/60"
        >
          {isAttendee ? 'Floor Map →' : 'Book a Booth →'}
        </Link>
      </div>
    </header>
  );
}
