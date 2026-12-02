import { getDevicePerformanceProfile } from './performance.js';

let activeLenis = null;
const scrollSyncListeners = new Set();
let scrollLockCount = 0;
let prevHtmlOverflow = '';

export const getLenisInstance = () => activeLenis;

export const acquirePageScrollLock = () => {
  if (typeof document === 'undefined') return;
  scrollLockCount += 1;
  if (scrollLockCount === 1) {
    prevHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (activeLenis) {
      activeLenis.stop();
    }
  }
};

export const releasePageScrollLock = () => {
  if (typeof document === 'undefined' || scrollLockCount === 0) return;
  scrollLockCount -= 1;
  if (scrollLockCount === 0) {
    document.documentElement.style.overflow = prevHtmlOverflow;
    if (activeLenis) {
      activeLenis.start();
    }
  }
};

export const registerScrollSync = (listener) => {
  if (typeof listener !== 'function') return () => {};
  scrollSyncListeners.add(listener);
  return () => {
    scrollSyncListeners.delete(listener);
  };
};

export const shouldPreventLenisScroll = (node) => {
  if (typeof window === 'undefined' || !node) return false;
  let current = node;
  while (current && current !== document.body && current !== document.documentElement) {
    if (current.nodeType === 1) {
      if (
        current.hasAttribute('data-lenis-prevent') ||
        current.hasAttribute('data-lenis-prevent-wheel')
      ) {
        return true;
      }
      const tag = current.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT') {
        return true;
      }
      const scrollHeight = current.scrollHeight || 0;
      const clientHeight = current.clientHeight || 0;
      if (scrollHeight > clientHeight + 1) {
        const cls = typeof current.className === 'string' ? current.className : '';
        if (/(?:^|\s)overflow-(?:y-)?(?:auto|scroll)(?:\s|$)/.test(cls)) {
          return true;
        }
        const style = window.getComputedStyle?.(current);
        if (style && (style.overflowY === 'auto' || style.overflowY === 'scroll')) {
          return true;
        }
      }
    }
    current = current.parentElement;
  }
  return false;
};

export const initLenisSmoothScroll = () => {
  if (typeof window === 'undefined') return () => {};

  // Use native GPU hardware touch/scroll on mobile & low-spec hardware
  const perf = getDevicePerformanceProfile();
  if (perf.isLowSpec || perf.isCoarsePointer || perf.prefersReducedMotion) {
    return () => {};
  }

  let disposed = false;
  let teardown = () => {};

  Promise.all([import('lenis'), import('lenis/dist/lenis.css')])
    .then(([{ default: Lenis }]) => {
      if (disposed) return;

      const lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        anchors: true,
        autoRaf: true,
        prevent: shouldPreventLenisScroll,
      });

      activeLenis = lenis;

      const onLenisScroll = () => {
        scrollSyncListeners.forEach((listener) => listener());
      };
      lenis.on('scroll', onLenisScroll);

      const onVisibilityChange = () => {
        if (document.hidden) {
          lenis.stop();
        } else if (scrollLockCount === 0) {
          lenis.start();
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      teardown = () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        lenis.off('scroll', onLenisScroll);
        lenis.destroy();
        if (activeLenis === lenis) {
          activeLenis = null;
        }
      };
    })
    .catch(() => {});

  return () => {
    disposed = true;
    teardown();
  };
};
