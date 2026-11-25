export const THEME_FALLBACKS = {
  "--bg-app": "#131200",
  "--bg-sidebar": "#191806",
  "--bg-surface": "#211f0a",
  "--bg-surface-hover": "#2c2910",
  "--bg-surface-deep": "#0b0a00",
  "--bg-input": "#0e0d00",
  "--border-subtle": "#333015",
  "--border-focus": "#78bc61",
  "--text-primary": "#f3f4e8",
  "--text-secondary": "#c59b76",
  "--text-muted": "#8b7358",
  "--color-primary": "#78bc61",
  "--color-primary-hover": "#64a64e",
  "--color-primary-deep": "#3d6330",
  "--color-accent": "#e9806e",
  "--color-sage": "#c0c781",
  "--color-camel": "#c59b76",
  "--color-salmon": "#e9806e",
  "--status-available": "#78bc61",
  "--status-pending": "#c59b76",
  "--status-occupied": "#4a4626",
  "--status-danger": "#e9806e",
  "--rgb-bg-app": "19 18 0",
  "--rgb-bg-sidebar": "25 24 6",
  "--rgb-bg-surface": "33 31 10",
  "--rgb-bg-surface-hover": "44 41 16",
  "--rgb-bg-surface-deep": "11 10 0",
  "--rgb-color-primary": "120 188 97",
  "--rgb-color-primary-deep": "61 99 48",
  "--rgb-color-sage": "192 199 129",
  "--rgb-color-camel": "197 155 118",
  "--rgb-color-salmon": "233 128 110",
  "--rgb-text-primary": "243 244 232",
};

/**
 * Resolves a CSS custom property name (`--color-primary`), `var(--color-primary)`,
 * or raw color literal against `:root` computed styles so Canvas, WebGL, and SVG
 * renderers stay reactive to global theme edits in `src/index.css`.
 */
export function resolveCssColor(input, fallback = "#78bc61") {
  if (!input || typeof input !== "string") return fallback;
  const trimmed = input.trim();

  let varName = null;
  if (trimmed.startsWith("--")) {
    varName = trimmed;
  } else {
    const match = /^var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)$/.exec(trimmed);
    if (match) varName = match[1];
  }

  if (!varName) return trimmed;

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const computed = getComputedStyle(document.documentElement)
      .getPropertyValue(varName)
      .trim();
    if (computed) return computed;
  }

  return THEME_FALLBACKS[varName] || fallback;
}

/**
 * Resolves a CSS color or `--rgb-*` variable into a comma-separated RGB triplet
 * string (e.g. `"120, 188, 97"`) for WebGL/gradient string interpolation.
 */
export function resolveCssRgbTriplet(input, fallback = "120, 188, 97") {
  const resolved = resolveCssColor(input, fallback);
  if (resolved.startsWith("#")) {
    const clean = resolved.slice(1);
    if (clean.length === 3) {
      const r = parseInt(clean[0] + clean[0], 16);
      const g = parseInt(clean[1] + clean[1], 16);
      const b = parseInt(clean[2] + clean[2], 16);
      return `${r}, ${g}, ${b}`;
    }
    if (clean.length >= 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `${r}, ${g}, ${b}`;
    }
  }
  const nums = resolved.match(/\d+/g);
  if (nums && nums.length >= 3) {
    return `${nums[0]}, ${nums[1]}, ${nums[2]}`;
  }
  return fallback;
}
