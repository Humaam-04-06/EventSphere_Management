  import { useEffect } from "react";

export const DARK_THEME_FALLBACKS = {
  "--bg-app": "#282c20",
  "--bg-sidebar": "#1f2319",
  "--bg-surface": "#343a26",
  "--bg-surface-hover": "#3b3c38",
  "--bg-surface-deep": "#111112",
  "--bg-input": "#1b1e15",
  "--border-subtle": "#3b3c38",
  "--border-focus": "#d2ff00",
  "--text-primary": "#f4f4ed",
  "--text-secondary": "#dde1d2",
  "--text-muted": "#b9bbad",
  "--text-on-brand": "#282c20",
  "--text-on-status": "#282c20",
  "--text-on-sage": "#282c20",
  "--text-on-camel": "#111112",
  "--color-primary": "#d2ff00",
  "--color-primary-hover": "#e0ff4d",
  "--color-primary-deep": "#d2ff00",
  "--color-accent": "#d2ff00",
  "--color-sage": "#b2c73a",
  "--color-sage-hover": "#c3da44",
  "--color-camel": "#ff6b00",
  "--color-salmon": "#d2ff00",
  "--color-bronze-ink": "#ff8a33",
  "--color-coral-ink": "#ff7a66",
  "--status-available": "#d2ff00",
  "--status-available-hover": "#b2c73a",
  "--status-pending": "#ff6b00",
  "--status-occupied": "#3b3c38",
  "--status-danger": "#ff6b4a",
  "--rgb-bg-app": "40 44 32",
  "--rgb-bg-sidebar": "31 35 25",
  "--rgb-bg-surface": "52 58 38",
  "--rgb-bg-surface-hover": "59 60 56",
  "--rgb-bg-surface-deep": "17 17 18",
  "--rgb-color-primary": "210 255 0",
  "--rgb-color-primary-deep": "210 255 0",
  "--rgb-color-sage": "178 199 58",
  "--rgb-color-camel": "255 107 0",
  "--rgb-color-salmon": "210 255 0",
  "--rgb-text-primary": "244 244 237",
};

export const THEME_FALLBACKS = DARK_THEME_FALLBACKS;

export function getActiveTheme() {
  return "dark";
}

export function applyTheme() {
  if (typeof document === "undefined") return;
  document.documentElement.classList.add("dark");
  try {
    localStorage.removeItem("eventsphere_theme");
  } catch {}
}

/**
 * React hook enforcing dark theme across `<html class="dark">` and returning
 * `{ theme: "dark", isDark: true }` for Canvas/WebGL/theme-aware components.
 */
export function useTheme() {
  useEffect(() => {
    applyTheme();
  }, []);

  return {
    theme: "dark",
    isDark: true,
  };
}

/**
 * Resolves a CSS custom property name (`--color-primary`), `var(--color-primary)`,
 * or raw color literal against dark-theme computed styles for Canvas/WebGL/SVG renderers.
 */
export function resolveCssColor(input, fallback = "#282c20") {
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

  return DARK_THEME_FALLBACKS[varName] || fallback;
}

/**
 * Resolves a CSS color or `--rgb-*` variable into a comma-separated RGB triplet
 * string (e.g. `"210, 255, 0"`) for WebGL/gradient string interpolation.
 */
export function resolveCssRgbTriplet(input, fallback = "210, 255, 0") {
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
