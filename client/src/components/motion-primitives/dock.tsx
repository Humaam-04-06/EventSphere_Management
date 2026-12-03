'use client';

import {
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
  type SpringOptions,
  AnimatePresence,
} from 'motion/react';
import {
  Children,
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';
import { getDevicePerformanceProfile } from '@/lib/performance';

const DEFAULT_MAGNIFICATION = 60;
const DEFAULT_DISTANCE = 150;
const DEFAULT_PANEL_HEIGHT = 48;

export type DockProps = {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  panelHeight?: number;
  magnification?: number;
  spring?: SpringOptions;
};

export type DockItemProps = {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  onPrefetch?: () => void;
  ariaLabel?: string;
  ariaCurrent?: React.AriaAttributes['aria-current'];
};

export type DockLabelProps = {
  className?: string;
  children: React.ReactNode;
};

export type DockIconProps = {
  className?: string;
  children: React.ReactNode;
};

export type DocContextType = {
  mouseX: MotionValue<number>;
  spring: SpringOptions;
  magnification: number;
  distance: number;
  interactive: boolean;
};

export type DockProviderProps = {
  children: React.ReactNode;
  value: DocContextType;
};

const DockContext = createContext<DocContextType | undefined>(undefined);

function DockProvider({ children, value }: DockProviderProps) {
  return <DockContext.Provider value={value}>{children}</DockContext.Provider>;
}

function useDock() {
  const context = useContext(DockContext);
  if (!context) {
    throw new Error('useDock must be used within a DockProvider');
  }
  return context;
}

function InteractiveDock({
  children,
  className,
  spring = { mass: 0.1, stiffness: 180, damping: 14 },
  magnification = DEFAULT_MAGNIFICATION,
  distance = DEFAULT_DISTANCE,
  panelHeight = DEFAULT_PANEL_HEIGHT,
}: DockProps) {
  const mouseX = useMotionValue(Infinity);

  const contextValue = useMemo(
    () => ({ mouseX, spring, distance, magnification, interactive: true }),
    [mouseX, spring, distance, magnification]
  );

  return (
    <div className='mx-2 flex max-w-full items-end pt-9 overflow-visible'>
      <div
        onMouseMove={({ clientX }) => {
          mouseX.set(clientX);
        }}
        onMouseLeave={() => {
          mouseX.set(Infinity);
        }}
        className={cn(
          'mx-auto flex w-fit items-center gap-4 rounded-2xl bg-sidebar/90 border border-subtle px-4',
          className
        )}
        style={{ height: panelHeight }}
        role='toolbar'
        aria-label='Application dock'
      >
        <DockProvider value={contextValue}>{children}</DockProvider>
      </div>
    </div>
  );
}

function StaticDock({
  children,
  className,
  panelHeight = DEFAULT_PANEL_HEIGHT,
}: DockProps) {
  const noopMouseX = useMotionValue(Infinity);
  const contextValue = useMemo(
    () => ({
      mouseX: noopMouseX,
      spring: { mass: 0.1, stiffness: 150, damping: 12 },
      magnification: 40,
      distance: 100,
      interactive: false,
    }),
    [noopMouseX]
  );

  return (
    <div className='mx-2 flex max-w-full items-end'>
      <div
        className={cn(
          'mx-auto flex w-fit items-center gap-4 rounded-2xl bg-sidebar/90 border border-subtle px-4',
          className
        )}
        style={{ minHeight: panelHeight }}
        role='toolbar'
        aria-label='Application dock'
      >
        <DockProvider value={contextValue}>{children}</DockProvider>
      </div>
    </div>
  );
}

function Dock(props: DockProps) {
  const perf = getDevicePerformanceProfile();
  const isInteractive =
    !perf.isLowSpec && !perf.isCoarsePointer && !perf.prefersReducedMotion;
  return isInteractive ? <InteractiveDock {...props} /> : <StaticDock {...props} />;
}

function InteractiveDockItem({ children, className, onClick, onPrefetch, ariaLabel, ariaCurrent }: DockItemProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const centerXRef = useRef<number | null>(null);
  const { distance, magnification, mouseX, spring } = useDock();
  const isHovered = useMotionValue(0);

  const measureCenter = useCallback(() => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect) {
      centerXRef.current = rect.left + rect.width / 2;
    }
  }, []);

  useEffect(() => {
    measureCenter();
    window.addEventListener('resize', measureCenter, { passive: true });
    return () => window.removeEventListener('resize', measureCenter);
  }, [measureCenter]);

  const mouseDistance = useTransform(mouseX, (val) => {
    if (!Number.isFinite(val)) return distance + 1;
    if (centerXRef.current === null) measureCenter();
    return val - (centerXRef.current ?? 0);
  });

  const maxScale = Math.min(1.45, Math.max(1.15, magnification / 40));
  const scaleTransform = useTransform(mouseDistance, [-distance, 0, distance], [1, maxScale, 1]);
  const scale = useSpring(scaleTransform, spring);

  return (
    <button
      ref={ref}
      type='button'
      onMouseEnter={() => {
        measureCenter();
        isHovered.set(1);
        onPrefetch?.();
      }}
      onMouseLeave={() => isHovered.set(0)}
      onFocus={() => {
        isHovered.set(1);
        onPrefetch?.();
      }}
      onBlur={() => isHovered.set(0)}
      className={cn(
        'relative inline-flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
        className
      )}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onClick={onClick}
    >
      {Children.map(children, (child) =>
        cloneElement(child as React.ReactElement, { scale, isHovered })
      )}
    </button>
  );
}

function StaticDockItem({ children, className, onClick, onPrefetch, ariaLabel, ariaCurrent }: DockItemProps) {
  return (
    <button
      type='button'
      onMouseEnter={() => onPrefetch?.()}
      onFocus={() => onPrefetch?.()}
      className={cn(
        'relative inline-flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
        className
      )}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onClick={onClick}
    >
      {Children.map(children, (child) =>
        cloneElement(child as React.ReactElement, { staticMode: true })
      )}
    </button>
  );
}

function DockItem(props: DockItemProps) {
  const { interactive } = useDock();
  return interactive ? <InteractiveDockItem {...props} /> : <StaticDockItem {...props} />;
}

function DockLabel({ children, className, ...rest }: DockLabelProps) {
  const restProps = rest as Record<string, unknown>;
  const staticMode = Boolean(restProps['staticMode']);
  const isHovered = restProps['isHovered'] as MotionValue<number> | undefined;
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (staticMode || !isHovered) return undefined;
    const unsubscribe = isHovered.on('change', (latest) => {
      setIsVisible(latest === 1);
    });
    return () => unsubscribe();
  }, [isHovered, staticMode]);

  if (staticMode) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: 1, y: -10 }}
          exit={{ opacity: 0, y: 0 }}
          transition={{ duration: 0.16 }}
          className={cn(
            'absolute -top-6 left-1/2 w-fit whitespace-pre rounded-md border border-subtle bg-surface px-2 py-0.5 text-xs text-ink-primary',
            className
          )}
          role='tooltip'
          style={{ x: '-50%' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DockIcon({ children, className, ...rest }: DockIconProps) {
  const restProps = rest as Record<string, unknown>;
  const staticMode = Boolean(restProps['staticMode']);
  const scale = restProps['scale'] as MotionValue<number> | undefined;

  if (staticMode || !scale) {
    return (
      <div className={cn('w-5 h-5 flex items-center justify-center', className)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      style={{ scale, transformOrigin: 'bottom center' }}
      className={cn('w-5 h-5 flex items-center justify-center will-change-transform', className)}
    >
      {children}
    </motion.div>
  );
}

export { Dock, DockIcon, DockItem, DockLabel };
