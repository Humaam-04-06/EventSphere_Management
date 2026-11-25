export const THEME_FALLBACKS = {
  "--bg-app": "#1d3354",
  "--bg-sidebar": "#172945",
  "--bg-surface": "#243d63",
  "--bg-surface-hover": "#2d4a75",
  "--bg-surface-deep": "#111e33",
  "--bg-input": "#14233b",
  "--border-subtle": "#385a8a",
  "--border-focus": "#d64045",
  "--text-primary": "#e9fff9",
  "--text-secondary": "#9ed8db",
  "--text-muted": "#7098ba",
  "--text-on-brand": "#ffffff",
  "--text-on-status": "#111e33",
  "--text-on-sage": "#111e33",
  "--text-on-camel": "#e9fff9",
  "--color-primary": "#d64045",
  "--color-primary-hover": "#b83237",
  "--color-primary-deep": "#7a2229",
  "--color-accent": "#9ed8db",
  "--color-sage": "#9ed8db",
  "--color-sage-hover": "#7fc8cd",
  "--color-camel": "#467599",
  "--color-salmon": "#d64045",
  "--status-available": "#9ed8db",
  "--status-available-hover": "#7fc8cd",
  "--status-pending": "#467599",
  "--status-occupied": "#2a4469",
  "--status-danger": "#d64045",
  "--rgb-bg-app": "29 51 84",
  "--rgb-bg-sidebar": "23 41 69",
  "--rgb-bg-surface": "36 61 99",
  "--rgb-bg-surface-hover": "45 74 117",
  "--rgb-bg-surface-deep": "17 30 51",
  "--rgb-color-primary": "214 64 69",
  "--rgb-color-primary-deep": "122 34 41",
  "--rgb-color-sage": "158 216 219",
  "--rgb-color-camel": "70 117 153",
  "--rgb-color-salmon": "214 64 69",
  "--rgb-text-primary": "233 255 249",
};

/**
 * Resolves a CSS custom property name (`--color-primary`), `var(--color-primary)`,
 * or raw color literal against `:root` computed styles so Canvas, WebGL, and SVG
 * renderers stay reactive to global theme edits in `src/index.css`.
 */
export function resolveCssColor(input, fallback = "#d64045") {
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
 * string (e.g. `"214, 64, 69"`) for WebGL/gradient string interpolation.
 */
export function resolveCssRgbTriplet(input, fallback = "214, 64, 69") {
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
