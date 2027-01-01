"use client";

import { motion, useTransform } from "framer-motion";
import { RotateCcw, ScanLine, ShieldCheck } from "lucide-react";
import { useScan } from "./scan-provider";

const BARS = 40;
/** Two gentle waves that climb to the right. Whole numbers, so the server and the browser agree. */
const heights = Array.from({ length: BARS }, (_, index) =>
  Math.round(22 + index * 1.1 + 15 * Math.sin(index / 3.1) + 9 * Math.sin(index / 1.3)),
);

/** How far the identity scan is, and a button to run it again. */
export function Verification() {
  const { progress, complete, phase, replay } = useScan();
  const clipPath = useTransform(progress, (value) => `inset(0 ${(1 - value) * 100}% 0 0)`);
  const percent = useTransform(progress, (value) => `${Math.round(value * 100)}%`);
  const closed = phase === "closed";
  const verified = complete && !closed;
  const Icon = verified ? ShieldCheck : ScanLine;

  return (
    <div className="card p-5">
      <div className="flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-surface">
          <Icon aria-hidden className="size-7" strokeWidth={1.75} />
        </span>
        <div>
          <p role="status" className="text-lg leading-snug font-semibold">
            {closed ? "ID card closed" : complete ? "Identity verified" : "Scanning identity"}
          </p>
          <p className="text-sm text-muted">
            {closed ? "Open it to run the scan" : <motion.span className="tabular-nums">{percent}</motion.span>}
            {!closed && " of the record read"}
          </p>
        </div>
      </div>
      {!closed && (
        <>
          <div aria-hidden className="relative mt-5 h-16">
            <Bars className="opacity-35" />
            <motion.div style={{ clipPath }} className="absolute inset-0">
              <Bars />
            </motion.div>
          </div>
          <button
            type="button"
            onClick={() => complete && replay()}
            aria-disabled={!complete}
            className="button-primary mt-5 flex min-h-11 w-full items-center justify-center gap-2 px-5 font-medium"
          >
            <RotateCcw aria-hidden className="size-4" />
            Replay scan
          </button>
        </>
      )}
    </div>
  );
}

function Bars({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 flex items-end gap-0.5 text-sky ${className}`}>
      {heights.map((height, index) => (
        <span key={index} className="grow rounded-t-[0.1875rem] bg-current" style={{ height: `${height}%` }} />
      ))}
    </div>
  );
}
