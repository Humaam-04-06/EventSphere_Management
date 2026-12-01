import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenisInstance } from '../../lib/smoothScroll';

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const lenis = getLenisInstance();

    if (hash) {
      const targetId = hash.slice(1);
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          if (lenis) {
            lenis.scrollTo(el, { offset: -76, duration: 1.0 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return true;
        }
        return false;
      };

      if (!scrollToTarget()) {
        // Retry briefly for lazy route chunks without blocking responsive navigation
        const timer = setTimeout(scrollToTarget, 180);
        return () => clearTimeout(timer);
      }
      return undefined;
    }

    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash]);

  return null;
}
