import { useEffect } from 'react';
import { computePreloaderDelay } from '../../lib/performance';

export const PRELOADER_ELEMENT_ID = 'es-preloader';
export const PRELOADER_DONE_CLASS = 'es-preloader--done';

export default function SitePreloader() {
  useEffect(() => {
    const el =
      typeof document !== 'undefined'
        ? document.getElementById(PRELOADER_ELEMENT_ID)
        : null;
    if (!el) return undefined;

    const prefersReducedMotion = Boolean(
      typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    let cancelled = false;
    let fadeTimer = null;
    let removeTimer = null;
    let safetyTimer = null;
    let loadHandler = null;

    const triggerDismiss = () => {
      if (cancelled || el.classList.contains(PRELOADER_DONE_CLASS)) return;
      el.classList.add(PRELOADER_DONE_CLASS);
      removeTimer = window.setTimeout(
        () => {
          el.remove();
        },
        prefersReducedMotion ? 0 : 320
      );
    };

    const scheduleDismiss = () => {
      if (cancelled) return;
      const elapsed =
        typeof performance !== 'undefined' && typeof performance.now === 'function'
          ? performance.now()
          : 0;
      const delay = computePreloaderDelay({
        elapsedMs: elapsed,
        minDurationMs: 420,
        reducedMotion: prefersReducedMotion,
      });
      if (fadeTimer) window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(triggerDismiss, delay);
    };

    if (prefersReducedMotion) {
      triggerDismiss();
    } else if (typeof document !== 'undefined' && document.readyState === 'complete') {
      scheduleDismiss();
    } else if (typeof window !== 'undefined') {
      loadHandler = () => scheduleDismiss();
      window.addEventListener('load', loadHandler, { once: true });
      safetyTimer = window.setTimeout(scheduleDismiss, 1200);
    }

    return () => {
      cancelled = true;
      if (loadHandler && typeof window !== 'undefined') {
        window.removeEventListener('load', loadHandler);
      }
      if (safetyTimer) window.clearTimeout(safetyTimer);
      if (fadeTimer) window.clearTimeout(fadeTimer);
      if (removeTimer) window.clearTimeout(removeTimer);
    };
  }, []);

  return null;
}
