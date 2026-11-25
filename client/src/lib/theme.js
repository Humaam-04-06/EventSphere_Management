export const THEME_FALLBACKS = {
  "--bg-app": "#f7ede2",
  "--bg-sidebar": "#efe0d1",
  "--bg-surface": "#fffbf6",
  "--bg-surface-hover": "#f5e2d8",
  "--bg-surface-deep": "#ecdbcb",
  "--bg-input": "#fffdf9",
  "--border-subtle": "#e0c7b8",
  "--border-focus": "#84a59d",
  "--text-primary": "#1f2d2b",
  "--text-secondary": "#4a605c",
  "--text-muted": "#677d79",
  "--text-on-brand": "#162422",
  "--text-on-status": "#162422",
  "--text-on-sage": "#241b11",
  "--text-on-camel": "#291b1a",
  "--color-primary": "#84a59d",
  "--color-primary-hover": "#6d9289",
  "--color-primary-deep": "#3f6159",
  "--color-accent": "#f28482",
  "--color-sage": "#f6bd60",
  "--color-sage-hover": "#e5aa4a",
  "--color-camel": "#f5cac3",
  "--color-salmon": "#f28482",
  "--color-bronze-ink": "#8f5c0d",
  "--color-coral-ink": "#b53d3b",
  "--status-available": "#84a59d",
  "--status-available-hover": "#6d9289",
  "--status-pending": "#f6bd60",
  "--status-occupied": "#c9b5a6",
  "--status-danger": "#f28482",
  "--rgb-bg-app": "247 237 226",
  "--rgb-bg-sidebar": "239 224 209",
  "--rgb-bg-surface": "255 251 246",
  "--rgb-bg-surface-hover": "245 226 216",
  "--rgb-bg-surface-deep": "236 219 203",
  "--rgb-color-primary": "132 165 157",
  "--rgb-color-primary-deep": "63 97 89",
  "--rgb-color-sage": "246 189 96",
  "--rgb-color-camel": "245 202 195",
  "--rgb-color-salmon": "242 132 130",
  "--rgb-text-primary": "31 45 43",
};

/**
 * Resolves a CSS custom property name (`--color-primary`), `var(--color-primary)`,
 * or raw color literal against `:root` computed styles so Canvas, WebGL, and SVG
 * renderers stay reactive to global theme edits in `src/index.css`.
 */
export function resolveCssColor(input, fallback = "#84a59d") {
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
 * string (e.g. `"132, 165, 157"`) for WebGL/gradient string interpolation.
 */
export function resolveCssRgbTriplet(input, fallback = "132, 165, 157") {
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
