"use client";

import { useSyncExternalStore } from "react";

export type Settings = {
  crt: boolean;
  grain: boolean;
  motion: boolean;
  sound: boolean;
  accent: "cyan" | "amber";
};

export const defaultSettings: Settings = {
  crt: true,
  grain: true,
  motion: true,
  sound: false,
  accent: "cyan",
};

const STORAGE_KEY = "mxjoi:settings";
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
      if (values.accent === "cyan" || values.accent === "amber") result.accent = values.accent;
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

export function updateSettings(patch: Partial<Settings>) {
  current = { ...getSettings(), ...patch };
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
