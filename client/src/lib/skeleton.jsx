import { createContext, useContext, useEffect, useState } from 'react';

export const SkeletonContext = createContext({
  forceSkeleton: false,
  toggleForceSkeleton: () => {},
});

export function useSkeletonMode() {
  return useContext(SkeletonContext);
}

/**
 * Coordinates skeleton visibility across initial route mount, async API
 * completion (`isReady`), and the global slow-network preview toggle.
 */
export function usePageSkeleton(isReady = true, minDurationMs = 420) {
  const { forceSkeleton } = useSkeletonMode();
  const [minDelayDone, setMinDelayDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinDelayDone(true);
    }, minDurationMs);
    return () => clearTimeout(timer);
  }, [minDurationMs]);

  return forceSkeleton || !minDelayDone || !isReady;
}
