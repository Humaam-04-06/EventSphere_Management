import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { acquirePageScrollLock, releasePageScrollLock } from '../../lib/smoothScroll';

/**
 * Shared accessible modal portal with Escape handling, backdrop-click protection,
 * and Lenis-aware body scroll locking.
 */
export default function PortalModal({
  isOpen,
  onClose,
  maxWidthClass = 'max-w-md',
  children,
}) {
  const backdropPressRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    acquirePageScrollLock();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      releasePageScrollLock();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      data-lenis-prevent=""
      onMouseDown={(e) => {
        backdropPressRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && backdropPressRef.current) {
          onClose?.();
        }
        backdropPressRef.current = false;
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#171a15]/70 backdrop-blur-md"
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto no-scrollbar rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl relative`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
