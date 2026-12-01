import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLenis = null;

export const getLenisInstance = () => activeLenis;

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
      const style = window.getComputedStyle(current);
      const isScrollableY =
        (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
        current.scrollHeight > current.clientHeight + 1;
      if (isScrollableY) {
        return true;
      }
    }
    current = current.parentElement;
  }
  return false;
};

export const initLenisSmoothScroll = () => {
  if (typeof window === 'undefined') return () => {};
  const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (reducedMotionQuery?.matches) {
    return () => {};
  }

  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
    anchors: true,
    autoRaf: false,
    prevent: shouldPreventLenisScroll,
  });

  activeLenis = lenis;

  const onLenisScroll = () => {
    ScrollTrigger.update();
  };
  lenis.on('scroll', onLenisScroll);

  const updateTicker = (time) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(updateTicker);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(updateTicker);
    lenis.off('scroll', onLenisScroll);
    lenis.destroy();
    if (activeLenis === lenis) {
      activeLenis = null;
    }
  };
};
