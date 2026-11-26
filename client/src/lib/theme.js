import { useState, useEffect } from "react";

export const THEME_STORAGE_KEY = "eventsphere_theme";

export const THEME_FALLBACKS = {
  "--bg-app": "#fffffb",
  "--bg-sidebar": "#f1f1f7",
  "--bg-surface": "#ffffff",
  "--bg-surface-hover": "#e8e8f3",
  "--bg-surface-deep": "#e2e2ef",
  "--bg-input": "#fafafc",
  "--border-subtle": "#b8b8d1",
  "--border-focus": "#5b5f97",
  "--text-primary": "#22243a",
  "--text-secondary": "#4a4e73",
  "--text-muted": "#63678d",
  "--text-on-brand": "#fffffb",
  "--text-on-status": "#22243a",
  "--text-on-sage": "#fffffb",
  "--text-on-camel": "#22243a",
  "--color-primary": "#5b5f97",
  "--color-primary-hover": "#494d82",
  "--color-primary-deep": "#5b5f97",
  "--color-accent": "#ffc145",
  "--color-sage": "#45497b",
  "--color-sage-hover": "#363963",
  "--color-camel": "#ffc145",
  "--color-salmon": "#ff6b6c",
  "--color-bronze-ink": "#8c5e00",
  "--color-coral-ink": "#b93536",
  "--status-available": "#ffc145",
  "--status-available-hover": "#f0b132",
  "--status-pending": "#ff6b6c",
  "--status-occupied": "#b8b8d1",
  "--status-danger": "#ff6b6c",
  "--rgb-bg-app": "255 255 251",
  "--rgb-bg-sidebar": "241 241 247",
  "--rgb-bg-surface": "255 255 255",
  "--rgb-bg-surface-hover": "232 232 243",
  "--rgb-bg-surface-deep": "226 226 239",
  "--rgb-color-primary": "91 95 151",
  "--rgb-color-primary-deep": "91 95 151",
  "--rgb-color-sage": "69 73 123",
  "--rgb-color-camel": "255 193 69",
  "--rgb-color-salmon": "255 107 108",
  "--rgb-text-primary": "34 36 58",
};

export const DARK_THEME_FALLBACKS = {
  ...THEME_FALLBACKS,
  "--bg-app": "#151624",
  "--bg-sidebar": "#1d1f33",
  "--bg-surface": "#262942",
  "--bg-surface-hover": "#303454",
  "--bg-surface-deep": "#0f101b",
  "--bg-input": "#191b2d",
  "--border-subtle": "#3d4166",
  "--border-focus": "#b8b8d1",
  "--text-primary": "#fffffb",
  "--text-secondary": "#d4d4e6",
  "--text-muted": "#b8b8d1",
  "--color-primary-hover": "#6e72ae",
  "--color-primary-deep": "#b8b8d1",
  "--color-sage": "#676ba8",
  "--color-sage-hover": "#7a7eb9",
  "--color-bronze-ink": "#ffc145",
  "--color-coral-ink": "#ff8586",
  "--status-available-hover": "#ffd06b",
  "--status-occupied": "#333654",
  "--rgb-bg-app": "21 22 36",
  "--rgb-bg-sidebar": "29 31 51",
  "--rgb-bg-surface": "38 41 66",
  "--rgb-bg-surface-hover": "48 52 84",
  "--rgb-bg-surface-deep": "15 16 27",
  "--rgb-color-primary-deep": "184 184 209",
  "--rgb-text-primary": "255 255 251",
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
  } catch { }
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
export function resolveCssColor(input, fallback = "#5b5f97") {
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
