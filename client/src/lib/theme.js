import { useState, useEffect } from "react";

export const THEME_STORAGE_KEY = "eventsphere_theme";

export const THEME_FALLBACKS = {
  "--bg-app": "#f9faf7",
  "--bg-sidebar": "#f1f4ec",
  "--bg-surface": "#ffffff",
  "--bg-surface-hover": "#eef3e8",
  "--bg-surface-deep": "#e6ece0",
  "--bg-input": "#fcfdfb",
  "--border-subtle": "#d3dbcd",
  "--border-focus": "#3f4739",
  "--text-primary": "#3f4739",
  "--text-secondary": "#555c4e",
  "--text-muted": "#717568",
  "--text-on-brand": "#e1f4cb",
  "--text-on-status": "#252b20",
  "--text-on-sage": "#252b20",
  "--text-on-camel": "#272d23",
  "--color-primary": "#3f4739",
  "--color-primary-hover": "#2e342a",
  "--color-primary-deep": "#3f4739",
  "--color-accent": "#e1f4cb",
  "--color-sage": "#bacba9",
  "--color-sage-hover": "#a7bb94",
  "--color-camel": "#f1bf98",
  "--color-salmon": "#f1bf98",
  "--color-bronze-ink": "#8a5125",
  "--color-coral-ink": "#9e3d2e",
  "--status-available": "#bacba9",
  "--status-available-hover": "#a7bb94",
  "--status-pending": "#f1bf98",
  "--status-occupied": "#d6dcd0",
  "--status-danger": "#b84a39",
  "--rgb-bg-app": "249 250 247",
  "--rgb-bg-sidebar": "241 244 236",
  "--rgb-bg-surface": "255 255 255",
  "--rgb-bg-surface-hover": "238 243 232",
  "--rgb-bg-surface-deep": "230 236 224",
  "--rgb-color-primary": "63 71 57",
  "--rgb-color-primary-deep": "63 71 57",
  "--rgb-color-sage": "186 203 169",
  "--rgb-color-camel": "241 191 152",
  "--rgb-color-salmon": "241 191 152",
  "--rgb-text-primary": "63 71 57",
};

export const DARK_THEME_FALLBACKS = {
  ...THEME_FALLBACKS,
  "--bg-app": "#171a15",
  "--bg-sidebar": "#1f241d",
  "--bg-surface": "#2a3026",
  "--bg-surface-hover": "#363d31",
  "--bg-surface-deep": "#11140f",
  "--bg-input": "#1d211a",
  "--border-subtle": "#3f4739",
  "--border-focus": "#f1bf98",
  "--text-primary": "#e1f4cb",
  "--text-secondary": "#bacba9",
  "--text-muted": "#989e8f",
  "--text-on-brand": "#22271e",
  "--text-on-status": "#22271e",
  "--text-on-sage": "#22271e",
  "--text-on-camel": "#22271e",
  "--color-primary": "#f1bf98",
  "--color-primary-hover": "#f5cca9",
  "--color-primary-deep": "#e1f4cb",
  "--color-sage": "#bacba9",
  "--color-sage-hover": "#cbe0b7",
  "--color-bronze-ink": "#f1bf98",
  "--color-coral-ink": "#ea8c7b",
  "--status-available": "#e1f4cb",
  "--status-available-hover": "#d1ecb2",
  "--status-occupied": "#363d31",
  "--status-danger": "#df7866",
  "--rgb-bg-app": "23 26 21",
  "--rgb-bg-sidebar": "31 36 29",
  "--rgb-bg-surface": "42 48 38",
  "--rgb-bg-surface-hover": "54 61 49",
  "--rgb-bg-surface-deep": "17 20 15",
  "--rgb-color-primary": "241 191 152",
  "--rgb-color-primary-deep": "225 244 203",
  "--rgb-text-primary": "225 244 203",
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
export function resolveCssColor(input, fallback = "#3f4739") {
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
