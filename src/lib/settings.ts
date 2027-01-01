"use client";

import { useSyncExternalStore } from "react";
import { STORAGE_KEY, themeColors } from "./theme";

export type Settings = {
  crt: boolean;
  grain: boolean;
  motion: boolean;
  sound: boolean;
  accent: "gold" | "blue";
  theme: "dark" | "light";
};

export const defaultSettings: Settings = {
  crt: false,
  grain: false,
  motion: true,
  sound: false,
  accent: "gold",
  theme: "light",
};

const listeners = new Set<() => void>();
let current: Settings | null = null;

function load(): Settings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    const result = { ...defaultSettings };
    if (saved && typeof saved === "object") {
      const values = saved as Record<string, unknown>;
      for (const key of ["crt", "grain", "motion", "sound"] as const) {
        if (typeof values[key] === "boolean") result[key] = values[key];
      }
      if (values.accent === "gold" || values.accent === "blue") result.accent = values.accent;
      if (values.theme === "dark" || values.theme === "light") result.theme = values.theme;
    }
    return result;
  } catch {
    return defaultSettings;
  }
}

export function getSettings(): Settings {
  current ??= load();
  return current;
}

/** Puts the current choices on the page itself, where the styles read them. */
export function applySettings() {
  const { accent, motion, theme } = getSettings();
  const root = document.documentElement;
  root.dataset.accent = accent;
  root.dataset.motion = motion ? "on" : "off";
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColors[theme]);
}

export function updateSettings(patch: Partial<Settings>) {
  const { theme, motion } = getSettings();
  const save = () => saveSettings(patch);
  const fades = patch.theme && patch.theme !== theme && motion && !window.matchMedia(REDUCED).matches;
  // One theme fades into the other. Browsers that cannot do this switch at once.
  if (fades && document.startViewTransition) document.startViewTransition(save);
  else save();
}

function saveSettings(patch: Partial<Settings>) {
  current = { ...getSettings(), ...patch };
  applySettings();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage can be blocked. The choice still applies until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, () => defaultSettings);
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(listener: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/** True only when both the visitor's system and the page settings allow motion. */
export function useMotionAllowed(): boolean {
  const { motion } = useSettings();
  return !useSystemReducedMotion() && motion;
}
