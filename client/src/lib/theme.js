import { useState, useEffect } from "react";

export const THEME_STORAGE_KEY = "eventsphere_theme";

export const THEME_FALLBACKS = {
  "--bg-app": "#f6f2ef",
  "--bg-sidebar": "#ebe3dd",
  "--bg-surface": "#ffffff",
  "--bg-surface-hover": "#f2eae4",
  "--bg-surface-deep": "#e2d7cf",
  "--bg-input": "#fcfaf8",
  "--border-subtle": "#d4c5bc",
  "--border-focus": "#ff4a1c",
  "--text-primary": "#3f2a2b",
  "--text-secondary": "#565656",
  "--text-muted": "#75645e",
  "--text-on-brand": "#ffffff",
  "--text-on-status": "#182917",
  "--text-on-sage": "#ffffff",
  "--text-on-camel": "#ffffff",
  "--color-primary": "#ff4a1c",
  "--color-primary-hover": "#e03a10",
  "--color-primary-deep": "#1e6b25",
  "--color-accent": "#81523f",
  "--color-sage": "#81523f",
  "--color-sage-hover": "#694030",
  "--color-camel": "#565656",
  "--color-salmon": "#ff4a1c",
  "--color-bronze-ink": "#81523f",
  "--color-coral-ink": "#c7310a",
  "--status-available": "#b2ffa9",
  "--status-available-hover": "#96f08c",
  "--status-pending": "#ff4a1c",
  "--status-occupied": "#cfc4bc",
  "--status-danger": "#ff4a1c",
  "--rgb-bg-app": "246 242 239",
  "--rgb-bg-sidebar": "235 227 221",
  "--rgb-bg-surface": "255 255 255",
  "--rgb-bg-surface-hover": "242 234 228",
  "--rgb-bg-surface-deep": "226 215 207",
  "--rgb-color-primary": "255 74 28",
  "--rgb-color-primary-deep": "30 107 37",
  "--rgb-color-sage": "129 82 63",
  "--rgb-color-camel": "86 86 86",
  "--rgb-color-salmon": "255 74 28",
  "--rgb-text-primary": "63 42 43",
};

export const DARK_THEME_FALLBACKS = {
  ...THEME_FALLBACKS,
  "--bg-app": "#1c1213",
  "--bg-sidebar": "#291b1c",
  "--bg-surface": "#3f2a2b",
  "--bg-surface-hover": "#4f3738",
  "--bg-surface-deep": "#140c0d",
  "--bg-input": "#231718",
  "--border-subtle": "#565656",
  "--text-primary": "#f5f0ec",
  "--text-secondary": "#d7c5bc",
  "--text-muted": "#b39b90",
  "--color-primary-deep": "#b2ffa9",
  "--color-accent": "#b2ffa9",
  "--color-bronze-ink": "#e6a98e",
  "--color-coral-ink": "#ff7854",
  "--status-occupied": "#4c3a39",
  "--rgb-bg-app": "28 18 19",
  "--rgb-bg-sidebar": "41 27 28",
  "--rgb-bg-surface": "63 42 43",
  "--rgb-bg-surface-hover": "79 55 56",
  "--rgb-bg-surface-deep": "20 12 13",
  "--rgb-color-primary-deep": "178 255 169",
  "--rgb-text-primary": "245 240 236",
};

export function getActiveTheme() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyTheme(mode) {
  if (typeof document === "undefined") return;
  const next = mode === "dark" ? "dark" : "light";
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {}
  window.dispatchEvent(new CustomEvent("eventsphere:themechange", { detail: next }));
}

export function toggleTheme() {
  applyTheme(getActiveTheme() === "dark" ? "light" : "dark");
}

/**
 * React hook returning `{ theme, isDark, setTheme, toggle }` synchronized
 * across `<html class="dark">` and multi-component theme switches.
 */
export function useTheme() {
  const [theme, setThemeState] = useState(getActiveTheme);

  useEffect(() => {
    const sync = () => setThemeState(getActiveTheme());
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    window.addEventListener("eventsphere:themechange", sync);
    window.addEventListener("storage", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("eventsphere:themechange", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return {
    theme,
    isDark: theme === "dark",
    setTheme: applyTheme,
    toggle: toggleTheme,
  };
}

/**
 * Resolves a CSS custom property name (`--color-primary`), `var(--color-primary)`,
 * or raw color literal against `:root` / `html.dark` computed styles so Canvas,
 * WebGL, and SVG renderers stay reactive to global theme changes and dark toggle.
 */
export function resolveCssColor(input, fallback = "#ff4a1c") {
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

  const map = getActiveTheme() === "dark" ? DARK_THEME_FALLBACKS : THEME_FALLBACKS;
  return map[varName] || fallback;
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
