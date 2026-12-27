"use client";

import { motion, useTransform } from "framer-motion";
import type { ReactNode } from "react";
import { useScan } from "./scan-provider";

type Props = {
  /** Scan position, from 0 to 1, at which this field is uncovered. */
  at: number;
  children: ReactNode;
  className?: string;
};

/**
 * Covers a field until the scan beam reaches it. The text is always in the page,
 * so search engines and screen readers never have to wait for the animation.
 */
export function Masked({ at, children, className = "" }: Props) {
  const { progress } = useScan();
  const scaleX = useTransform(progress, [at, Math.min(at + 0.16, 1)], [1, 0]);
  return (
    <div className={`relative ${className}`}>
      {children}
      <motion.span
        aria-hidden
        data-mask
        style={{ scaleX, originX: 1 }}
        className="pointer-events-none absolute inset-y-0 -inset-x-1 bg-[#14232a]"
      />
    </div>
  );
}
