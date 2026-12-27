"use client";

import { useSpring } from "framer-motion";
import { useEffect } from "react";
import { useMotionAllowed } from "./settings";

const GLIDE = { stiffness: 70, damping: 18 };

/**
 * The mouse or finger position from -1 to 1 on each axis, with 0 in the middle, eased so
 * things drift after it. Returns to 0 when the finger lifts. Stays at 0 when animation is off.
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
    const aim = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
      x.set((clientX / window.innerWidth) * 2 - 1);
      y.set((clientY / window.innerHeight) * 2 - 1);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "mouse") aim(event);
    };
    // Touch events keep coming while the page scrolls. Pointer events stop there.
    const drag = (event: TouchEvent) => aim(event.touches[0]);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    window.addEventListener("touchstart", drag, { passive: true });
    window.addEventListener("touchmove", drag, { passive: true });
    window.addEventListener("touchend", rest);
    window.addEventListener("touchcancel", rest);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", rest);
      window.removeEventListener("touchstart", drag);
      window.removeEventListener("touchmove", drag);
      window.removeEventListener("touchend", rest);
      window.removeEventListener("touchcancel", rest);
    };
  }, [motionAllowed, x, y]);

  return { x, y };
}
