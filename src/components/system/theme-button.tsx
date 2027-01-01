"use client";

import { Moon, Sun } from "lucide-react";
import { updateSettings, useSettings } from "@/lib/settings";
import { playCue } from "@/lib/sound";

/** Switches between the dark and the light theme. The icon shows the one it leads to. */
export function ThemeButton() {
  const { theme } = useSettings();
  const next = theme === "dark" ? "light" : "dark";
  const Icon = next === "light" ? Sun : Moon;

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme`}
      onClick={() => {
        updateSettings({ theme: next });
        playCue("tick");
      }}
      className="grid size-11 place-items-center rounded-lg text-muted transition-colors hover:text-ink focus-visible:-outline-offset-4"
    >
      <Icon aria-hidden className="size-5" strokeWidth={1.6} />
    </button>
  );
}
