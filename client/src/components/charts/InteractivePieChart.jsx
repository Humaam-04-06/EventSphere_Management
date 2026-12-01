import React, { useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { getDevicePerformanceProfile } from '@/lib/performance';

function ChartTooltip({ active, payload, total, unitLabel }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;

  return (
    <div className="rounded-xl bg-surface-deep/95 border border-subtle px-3 py-2 shadow-2xl backdrop-blur-md text-xs font-sans">
      <div className="flex items-center gap-2 mb-0.5">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: item.color }}
        />
        <span className="font-semibold text-ink-primary">{item.name}</span>
      </div>
      <div className="font-mono text-[11px] text-ink-secondary">
        <strong className="text-ink-primary">{Number(item.value).toLocaleString()}</strong>{' '}
        {unitLabel ? `${unitLabel} ` : ''}({pct}%)
      </div>
    </div>
  );
}

/**
 * Interactive Donut / Pie Chart styled to EventSphere's dark theme using Recharts.
 * Supports hover focus, click-to-filter callbacks, and accessible keyboard legend buttons.
 */
export default function InteractivePieChart({
  title,
  subtitle,
  data = [],
  activeKey = null,
  onSelectSlice = null,
  centerValue = null,
  centerLabel = null,
  emptyMessage = 'No telemetry records available yet.',
  headerRight = null,
  unitLabel = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const perf = getDevicePerformanceProfile();
  const [hoveredKey, setHoveredKey] = useState(null);

  const nonZeroData = useMemo(
    () =>
      data
        .filter((d) => Number(d.value) > 0)
        .map((d) => ({ ...d, value: Number(d.value) })),
    [data]
  );

  const total = useMemo(
    () => nonZeroData.reduce((sum, item) => sum + item.value, 0),
    [nonZeroData]
  );

  const focusedKey = hoveredKey || activeKey;
  const focusedItem = useMemo(
    () => data.find((d) => d.key === focusedKey) || null,
    [data, focusedKey]
  );

  const displayCenterValue = useMemo(() => {
    if (focusedItem && total > 0) {
      return `${Math.round((Number(focusedItem.value) / total) * 100)}%`;
    }
    if (centerValue !== null && centerValue !== undefined) return centerValue;
    return total.toLocaleString();
  }, [focusedItem, total, centerValue]);

  const displayCenterLabel = useMemo(() => {
    if (focusedItem) return focusedItem.name;
    if (centerLabel) return centerLabel;
    return total > 0 ? 'Total' : 'Empty';
  }, [focusedItem, centerLabel, total]);

  const handleItemClick = (entry) => {
    if (!onSelectSlice || !entry) return;
    onSelectSlice(entry);
  };

  return (
    <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold font-display text-ink-primary">{title}</h3>
          {subtitle && (
            <p className="text-xs text-ink-secondary font-sans mt-0.5">{subtitle}</p>
          )}
        </div>
        {headerRight}
      </div>

      {total === 0 ? (
        <div className="min-h-[210px] rounded-2xl bg-app border border-subtle flex items-center justify-center p-6 text-center text-xs font-sans text-ink-secondary">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
          {/* Donut Chart Canvas */}
          <div className="sm:col-span-6 relative h-[200px] min-w-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZeroData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={nonZeroData.length > 1 ? 3 : 0}
                  stroke="#1f2319"
                  strokeWidth={2}
                  isAnimationActive={!shouldReduceMotion && !perf.isLowSpec}
                  animationDuration={450}
                  onMouseLeave={() => setHoveredKey(null)}
                >
                  {nonZeroData.map((entry) => {
                    const isFocused = !focusedKey || focusedKey === entry.key;
                    return (
                      <Cell
                        key={entry.key}
                        fill={entry.color}
                        fillOpacity={isFocused ? 1 : 0.35}
                        className={onSelectSlice ? 'cursor-pointer outline-none' : 'outline-none'}
                        onMouseEnter={() => setHoveredKey(entry.key)}
                        onClick={() => handleItemClick(entry)}
                      />
                    );
                  })}
                </Pie>
                <Tooltip
                  content={<ChartTooltip total={total} unitLabel={unitLabel} />}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Readout Overlay */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-xl font-bold font-mono text-ink-primary leading-none">
                {displayCenterValue}
              </span>
              <span className="text-[11px] font-sans text-ink-secondary mt-1 max-w-[92px] truncate">
                {displayCenterLabel}
              </span>
            </div>
          </div>

          {/* Interactive Clickable Breakdown Legend */}
          <div className="sm:col-span-6 space-y-2">
            {data.map((item) => {
              const count = Number(item.value) || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              const isActive = activeKey === item.key;
              const isInteractive = Boolean(onSelectSlice);

              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={!isInteractive}
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(item.key)}
                  onBlur={() => setHoveredKey(null)}
                  onClick={() => handleItemClick(item)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border text-left text-xs font-sans transition-colors ${
                    isInteractive ? 'cursor-pointer' : 'cursor-default'
                  } ${
                    isActive
                      ? 'bg-surface border-brand text-ink-primary font-semibold'
                      : 'bg-app/80 hover:bg-surface border-subtle text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono text-[11px]">
                    <span className="text-ink-primary font-semibold">{count}</span>
                    <span className="text-ink-muted w-9 text-right">{pct}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
