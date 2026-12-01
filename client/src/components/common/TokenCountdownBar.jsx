import React, { useEffect, useState } from 'react';

/**
 * Isolates the 1-second revolving pass countdown so heavy parent pages
 * (PassportsPage / AttendeeDashboard) only re-render when the 30s token rotates.
 */
export default function TokenCountdownBar({
  initialSeconds = 30,
  onRotate,
  label = 'Dynamic Token',
  token = '',
  barBgClass = 'bg-surface',
  textClass = 'text-ink-secondary',
  accentClass = 'text-brand-deep',
  heightClass = 'h-1',
  tokenPrefix = '',
  showTokenInline = false,
}) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setSeconds((prev) => {
        if (prev <= 1) {
          onRotate?.();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onRotate]);

  return (
    <div className="w-full">
      <div className={`flex items-center justify-between text-[11px] font-mono ${textClass} mb-1`}>
        {showTokenInline ? (
          <span>
            {tokenPrefix}
            <strong>{token}</strong>
          </span>
        ) : (
          <span className="font-sans">{label}</span>
        )}
        <span className={accentClass}>{seconds}s</span>
      </div>
      <div className={`w-full ${barBgClass} ${heightClass} rounded-full overflow-hidden`}>
        <div
          className="h-full bg-brand transition-[width] duration-1000 ease-linear rounded-full"
          style={{ width: `${(seconds / 30) * 100}%` }}
        />
      </div>
    </div>
  );
}
