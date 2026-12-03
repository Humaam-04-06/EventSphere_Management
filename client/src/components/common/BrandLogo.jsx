import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Custom EventSphere geometric sphere + orbital sync vector logo.
 * Mirrors client/public/favicon.svg for cohesive branding across headers,
 * footers, sidebars, and interactive hardware frames.
 */
export function BrandLogoMark({ className = 'w-9 h-9', showFrame = true }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {showFrame && (
        <>
          <rect x="2" y="2" width="60" height="60" rx="16" fill="#1f2319" />
          <rect x="2" y="2" width="60" height="60" rx="16" stroke="#3b3c38" strokeWidth="2.5" />
        </>
      )}

      {/* Back Orbital Arc */}
      <ellipse
        cx="32"
        cy="32"
        rx="23.5"
        ry="9.5"
        transform="rotate(-26 32 32)"
        stroke="#b2c73a"
        strokeOpacity="0.45"
        strokeWidth="2.6"
      />

      {/* Architectural Sphere Wireframe */}
      <circle cx="32" cy="32" r="15" fill="#282c20" stroke="#dde1d2" strokeWidth="2.2" />
      <ellipse
        cx="32"
        cy="32"
        rx="7"
        ry="15"
        stroke="#b2c73a"
        strokeOpacity="0.75"
        strokeWidth="1.8"
      />
      <path
        d="M17.5 32 H46.5"
        stroke="#b2c73a"
        strokeOpacity="0.75"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Center Booth Diamond */}
      <path d="M32 27.5 L36.5 32 L32 36.5 L27.5 32 Z" fill="#d2ff00" />

      {/* Front Acid-Lime Orbital Sync Arc */}
      <path
        d="M11.8 40.5 C17.8 44.8 33.8 41.2 46.2 31.8 C52.4 27.1 54.4 22.8 52.8 20.1"
        stroke="#d2ff00"
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      {/* Orbital Live Signal Node */}
      <circle cx="49.5" cy="21" r="4.2" fill="#d2ff00" stroke="#1f2319" strokeWidth="1.6" />
    </svg>
  );
}

export default BrandLogoMark;
