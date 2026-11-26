import { useState, useEffect } from "react";

export const THEME_STORAGE_KEY = "eventsphere_theme";

export const THEME_FALLBACKS = {
  "--bg-app": "#f4f7fb",
  "--bg-sidebar": "#e9eff7",
  "--bg-surface": "#ffffff",
  "--bg-surface-hover": "#eef3fa",
  "--bg-surface-deep": "#dee6f3",
  "--bg-input": "#fafbfd",
  "--border-subtle": "#cbd5e6",
  "--border-focus": "#4d9de0",
  "--text-primary": "#161925",
  "--text-secondary": "#474e68",
  "--text-muted": "#606884",
  "--text-on-brand": "#091728",
  "--text-on-status": "#082013",
  "--text-on-sage": "#ffffff",
  "--text-on-camel": "#161925",
  "--color-primary": "#4d9de0",
  "--color-primary-hover": "#3688ce",
  "--color-primary-deep": "#1a69ae",
  "--color-accent": "#3bb273",
  "--color-sage": "#7768ae",
  "--color-sage-hover": "#64559c",
  "--color-camel": "#e1bc29",
  "--color-salmon": "#e15554",
  "--color-bronze-ink": "#564690",
  "--color-coral-ink": "#b93231",
  "--status-available": "#3bb273",
  "--status-available-hover": "#2fa064",
  "--status-pending": "#e1bc29",
  "--status-occupied": "#c2cada",
  "--status-danger": "#e15554",
  "--rgb-bg-app": "244 247 251",
  "--rgb-bg-sidebar": "233 239 247",
  "--rgb-bg-surface": "255 255 255",
  "--rgb-bg-surface-hover": "238 243 250",
  "--rgb-bg-surface-deep": "222 230 243",
  "--rgb-color-primary": "77 157 224",
  "--rgb-color-primary-deep": "26 105 174",
  "--rgb-color-sage": "119 104 174",
  "--rgb-color-camel": "225 188 41",
  "--rgb-color-salmon": "225 85 84",
  "--rgb-text-primary": "22 25 37",
};

export const DARK_THEME_FALLBACKS = {
  ...THEME_FALLBACKS,
  "--bg-app": "#0f131e",
  "--bg-sidebar": "#161b2b",
  "--bg-surface": "#1e2438",
  "--bg-surface-hover": "#283049",
  "--bg-surface-deep": "#090c14",
  "--bg-input": "#131826",
  "--border-subtle": "#343d59",
  "--text-primary": "#f2f5fa",
  "--text-secondary": "#c2cbe0",
  "--text-muted": "#949fba",
  "--color-primary-hover": "#62aded",
  "--color-primary-deep": "#60aeec",
  "--color-accent": "#3bb273",
  "--color-sage-hover": "#8b7cc2",
  "--color-bronze-ink": "#a799de",
  "--color-coral-ink": "#ee7271",
  "--status-available-hover": "#49c483",
  "--status-occupied": "#30374f",
  "--rgb-bg-app": "15 19 30",
  "--rgb-bg-sidebar": "22 27 43",
  "--rgb-bg-surface": "30 36 56",
  "--rgb-bg-surface-hover": "40 48 73",
  "--rgb-bg-surface-deep": "9 12 20",
  "--rgb-color-primary-deep": "96 174 236",
  "--rgb-text-primary": "242 245 250",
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
export function resolveCssColor(input, fallback = "#4d9de0") {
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
