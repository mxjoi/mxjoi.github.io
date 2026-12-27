"use client";

import { motion, useTransform } from "framer-motion";
import { Corners } from "@/components/ui/corners";
import type { FrameArea } from "@/content/types";
import { useScan } from "./scan-provider";

export type Target = FrameArea & {
  /** Scan position, from 0 to 1, at which the frame jumps here. */
  at: number;
};

const JUMP = 0.03;

type Props = { targets: Target[]; className: string };

/** A frame that holds on each target in turn. Areas are percentages of the parent. */
export function Tracker({ targets, className }: Props) {
  const { progress, complete } = useScan();
  const stops = targets.flatMap(({ at }, index) => (index === 0 ? [at] : [at, at + JUMP]));
  const track = (key: keyof FrameArea) =>
    targets.flatMap((target, index) =>
      index === 0 ? [`${target[key]}%`] : [`${targets[index - 1][key]}%`, `${target[key]}%`],
    );
  const left = useTransform(progress, stops, track("left"));
  const top = useTransform(progress, stops, track("top"));
  const width = useTransform(progress, stops, track("width"));
  const height = useTransform(progress, stops, track("height"));

  return (
    <motion.div aria-hidden data-tracker style={{ left, top, width, height }} className={`absolute ${className}`}>
      <Corners size="size-5" weight="border-2" />
      <span className="absolute top-1/2 left-1/2 h-px w-3 -translate-1/2 bg-current" />
      <span className="absolute top-1/2 left-1/2 h-3 w-px -translate-1/2 bg-current" />
      <span
        className={`absolute bottom-full left-0 mb-1.5 px-2 py-0.5 font-data text-[0.6875rem] tracking-[0.2em] whitespace-nowrap uppercase ${
          complete ? "bg-accent text-ground" : "bg-signal text-ground"
        }`}
      >
        {complete ? "Verified" : "Scanning"}
      </span>
    </motion.div>
  );
}
