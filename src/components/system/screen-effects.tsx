"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { useMotionAllowed, useSettings } from "@/lib/settings";

/** Applies the visitor's visual preferences to the whole page. */
export function ScreenEffects({ children }: { children: ReactNode }) {
  const { crt, grain, motion, accent } = useSettings();
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent = accent;
    root.dataset.motion = motion ? "on" : "off";
  }, [accent, motion]);

  return (
    <MotionConfig reducedMotion={motionAllowed ? "never" : "always"}>
      {children}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {grain && <div data-effect="grain" className="screen-grain absolute" />}
        {crt && <div data-effect="crt" className="screen-crt absolute inset-0" />}
      </div>
    </MotionConfig>
  );
}
