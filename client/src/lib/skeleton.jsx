import { useEffect, useState } from 'react';

/**
 * Shows the page skeleton until both the minimum settle duration and
 * async data readiness (`isReady`) resolve.
 */
export function usePageSkeleton(isReady = true, minDurationMs = 420) {
  const [minDelayDone, setMinDelayDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinDelayDone(true);
    }, minDurationMs);
    return () => clearTimeout(timer);
  }, [minDurationMs]);

  return !minDelayDone || !isReady;
}
