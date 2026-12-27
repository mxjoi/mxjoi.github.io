"use client";

import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { Corners } from "@/components/ui/corners";
import { EditableText } from "@/components/ui/editable-text";
import { identity } from "@/content/profile";
import { todo } from "@/content/types";
import { useNow } from "@/lib/browser-state";
import { useScan } from "./scan-provider";
import { Tracker, type Target } from "./tracker";

const { photo } = identity;
/** Scan positions between which the photograph is uncovered. */
const REVEAL = [0.12, 0.42];

const targets: Target[] = photo
  ? [
      { at: 0.34, ...photo.eyes },
      { at: 0.6, ...photo.mouth },
      { at: 0.8, ...photo.face },
    ]
  : [];

/** The profile photograph, framed like a camera view while the scan tracks it. */
export function PortraitPlate() {
  const { progress, complete } = useScan();
  const [tracking, setTracking] = useState(false);
  useMotionValueEvent(progress, "change", (value) => setTracking(value >= targets[0]?.at));
  const clipPath = useTransform(progress, REVEAL, ["inset(0 0 100% 0)", "inset(0 0 0% 0)"]);
  const beam = useTransform(progress, REVEAL, ["0%", "100%"]);
  const beamOpacity = useTransform(progress, [0, REVEAL[0], REVEAL[1], REVEAL[1] + 0.02], [0, 1, 1, 0]);

  return (
    <div className="@container-size absolute inset-0 overflow-hidden bg-[#02060d] text-accent">
      {photo ? (
        <motion.div data-photo style={{ clipPath }} className="absolute inset-0">
          {/* The square photograph sits at the left. Its dark side fades into the frame. */}
          <div className="absolute top-0 left-0 aspect-square w-[max(calc(100cqh+2px),min(100cqw,135cqh))]">
            <div className="absolute inset-0 isolate mask-r-from-75%">
              <Image
                src={photo.src}
                alt={`Portrait of ${identity.name}`}
                fill
                priority
                sizes="(min-width: 64rem) 36rem, 100vw"
                className="object-cover brightness-110 saturate-[0.55]"
              />
              <div aria-hidden className="absolute inset-0 bg-accent opacity-40 mix-blend-color" />
            </div>
            {tracking && <Tracker targets={targets} className="text-accent" />}
          </div>
        </motion.div>
      ) : (
        <p className="absolute inset-0 grid place-items-center p-6">
          <EditableText value={todo("Add profile photograph")} />
        </p>
      )}

      <div aria-hidden className="plate-lines absolute inset-0" />
      {!complete && photo && (
        <motion.div
          aria-hidden
          style={{ top: beam, opacity: beamOpacity }}
          className="absolute inset-x-0 h-0"
        >
          <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-accent/40 to-transparent" />
          <div className="absolute inset-x-0 h-0.5 bg-white" />
        </motion.div>
      )}

      <dl className="absolute top-3 right-3 hidden w-36 bg-ground/70 px-3 py-1 sm:block xl:w-44 xl:px-4">
        {identity.facts.map((fact, index) => (
          <Fact key={fact.label} {...fact} at={0.5 + index * 0.14} />
        ))}
      </dl>

      <Timestamp />
      <Corners size="size-5" weight="border-2" />
    </div>
  );
}

function Fact({ label, value, at }: { label: string; value: string; at: number }) {
  const { progress } = useScan();
  const scaleX = useTransform(progress, [at, at + 0.12], [0, 1]);
  return (
    <div className="relative py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-data text-[0.8125rem] font-medium text-ink">{value}</dd>
      <motion.span
        aria-hidden
        style={{ scaleX }}
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-accent"
      />
    </div>
  );
}

function Timestamp() {
  const now = useNow();
  if (!now) return null;
  const two = (value: number) => String(value).padStart(2, "0");
  const date = [now.getFullYear(), two(now.getMonth() + 1), two(now.getDate())].join(".");
  const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map(two).join(":");
  return (
    <span
      aria-hidden
      className="absolute bottom-2.5 left-4 bg-ground/60 px-1.5 font-data text-[0.6875rem] text-ink tabular-nums"
    >
      {date} {time}
    </span>
  );
}
