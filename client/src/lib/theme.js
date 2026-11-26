import { useState, useEffect } from "react";

export const THEME_STORAGE_KEY = "eventsphere_theme";

export const THEME_FALLBACKS = {
  "--bg-app": "#f4f4ed",
  "--bg-sidebar": "#ebeee0",
  "--bg-surface": "#fafaf6",
  "--bg-surface-hover": "#e2e6d5",
  "--bg-surface-deep": "#dde1d2",
  "--bg-input": "#f8f8f2",
  "--border-subtle": "#c8cbbd",
  "--border-focus": "#282c20",
  "--text-primary": "#282c20",
  "--text-secondary": "#3b3c38",
  "--text-muted": "#535450",
  "--text-on-brand": "#282c20",
  "--text-on-status": "#282c20",
  "--text-on-sage": "#282c20",
  "--text-on-camel": "#111112",
  "--color-primary": "#d2ff00",
  "--color-primary-hover": "#c4ed00",
  "--color-primary-deep": "#536600",
  "--color-accent": "#d2ff00",
  "--color-sage": "#b2c73a",
  "--color-sage-hover": "#9db229",
  "--color-camel": "#ff6b00",
  "--color-salmon": "#d2ff00",
  "--color-bronze-ink": "#b84a00",
  "--color-coral-ink": "#b83227",
  "--status-available": "#b2c73a",
  "--status-available-hover": "#9db229",
  "--status-pending": "#ff6b00",
  "--status-occupied": "#c8cbbd",
  "--status-danger": "#c93b2b",
  "--rgb-bg-app": "244 244 237",
  "--rgb-bg-sidebar": "235 238 224",
  "--rgb-bg-surface": "250 250 246",
  "--rgb-bg-surface-hover": "226 230 213",
  "--rgb-bg-surface-deep": "221 225 210",
  "--rgb-color-primary": "210 255 0",
  "--rgb-color-primary-deep": "83 102 0",
  "--rgb-color-sage": "178 199 58",
  "--rgb-color-camel": "255 107 0",
  "--rgb-color-salmon": "210 255 0",
  "--rgb-text-primary": "40 44 32",
};

export const DARK_THEME_FALLBACKS = {
  ...THEME_FALLBACKS,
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
  "--color-sage": "#b2c73a",
  "--color-sage-hover": "#c3da44",
  "--color-bronze-ink": "#ff8a33",
  "--color-coral-ink": "#ff7a66",
  "--status-available": "#d2ff00",
  "--status-available-hover": "#b2c73a",
  "--status-occupied": "#3b3c38",
  "--status-danger": "#ff6b4a",
  "--rgb-bg-app": "40 44 32",
  "--rgb-bg-sidebar": "31 35 25",
  "--rgb-bg-surface": "52 58 38",
  "--rgb-bg-surface-hover": "59 60 56",
  "--rgb-bg-surface-deep": "17 17 18",
  "--rgb-color-primary": "210 255 0",
  "--rgb-color-primary-deep": "210 255 0",
  "--rgb-text-primary": "244 244 237",
};

export function getActiveTheme() {
  if (typeof document === "undefined") return "dark";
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

  const map = getActiveTheme() === "dark" ? DARK_THEME_FALLBACKS : THEME_FALLBACKS;
  return map[varName] || fallback;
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
