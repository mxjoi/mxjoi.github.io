"use client";

import { motion, useTransform } from "framer-motion";
import { RotateCcw, ShieldCheck, ScanLine } from "lucide-react";
import { useScan } from "./scan-provider";

const TICKS = 48;

export function Verification() {
  const { progress, complete, replay } = useScan();
  const clipPath = useTransform(progress, (value) => `inset(0 ${(1 - value) * 100}% 0 0)`);
  const percent = useTransform(progress, (value) => `${Math.round(value * 100)}%`);
  const Icon = complete ? ShieldCheck : ScanLine;

  return (
    <div className="border border-line bg-panel/85 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p role="status" className="flex items-center gap-3 font-display text-[0.9375rem]">
          <Icon aria-hidden className={`size-5 ${complete ? "text-accent" : "text-signal"}`} />
          {complete ? "Identity verified" : "Scanning identity"}
        </p>
        <button
          type="button"
          onClick={replay}
          disabled={!complete}
          className="inline-flex min-h-11 items-center gap-2 border border-line px-4 font-display text-sm transition-colors hover:border-accent hover:text-accent disabled:cursor-default disabled:border-line disabled:text-muted"
        >
          <RotateCcw aria-hidden className="size-4" />
          Replay scan
        </button>
      </div>
      <div aria-hidden className="mt-4 flex items-center gap-4">
        <div className="relative h-4 flex-1">
          <Ticks className="text-line" />
          <motion.div style={{ clipPath }} className="absolute inset-0">
            <Ticks className={complete ? "text-accent" : "text-signal"} />
          </motion.div>
        </div>
        <motion.span className="w-11 text-right font-data text-sm tabular-nums">{percent}</motion.span>
      </div>
    </div>
  );
}

function Ticks({ className }: { className: string }) {
  return (
    <svg
      viewBox={`0 0 ${TICKS * 4} 16`}
      preserveAspectRatio="none"
      className={`absolute inset-0 size-full ${className}`}
    >
      {Array.from({ length: TICKS }, (_, index) => (
        <rect
          key={index}
          x={index * 4}
          y={index % 8 === 0 ? 0 : 5}
          width={1.6}
          height={index % 8 === 0 ? 16 : 11}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
