"use client";

import { useSpring } from "framer-motion";
import { useEffect } from "react";
import { useMotionAllowed } from "./settings";

const GLIDE = { stiffness: 70, damping: 18 };

/**
 * The mouse position from -1 to 1 on each axis, with 0 in the middle, eased so things
 * drift after it. Stays at 0 for touch and when animation is off.
 */
export function usePointer() {
  const x = useSpring(0, GLIDE);
  const y = useSpring(0, GLIDE);
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const rest = () => {
      x.set(0);
      y.set(0);
    };
    if (!motionAllowed) {
      x.jump(0);
      y.jump(0);
      return;
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set((event.clientX / window.innerWidth) * 2 - 1);
      y.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", rest);
    };
  }, [motionAllowed, x, y]);

  return { x, y };
}
