"use client";

import { motion, useTransform } from "framer-motion";
import { usePointer } from "@/lib/pointer";

/** A dark, foggy room fixed behind the whole page. The near fog shifts more than the far fog. */
export function Atmosphere() {
  const { x, y } = usePointer();
  const farX = useTransform(x, (value) => value * -14);
  const farY = useTransform(y, (value) => value * -8);
  const nearX = useTransform(x, (value) => value * -40);
  const nearY = useTransform(y, (value) => value * -20);

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
      <div className="room absolute inset-0" />
      <motion.div className="absolute inset-0" style={{ x: farX, y: farY }}>
        <div className="fog fog-far absolute" />
      </motion.div>
      <motion.div className="absolute inset-0" style={{ x: nearX, y: nearY }}>
        <div className="fog fog-near absolute" />
      </motion.div>
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ground to-transparent" />
    </div>
  );
}
