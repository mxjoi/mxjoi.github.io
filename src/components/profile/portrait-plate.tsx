"use client";

import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { useState } from "react";
import { Corners } from "@/components/ui/corners";
import { EditableText } from "@/components/ui/editable-text";
import { identity } from "@/content/profile";
import { todo } from "@/content/types";
import { useNow } from "@/lib/browser-state";
import { CodePortrait } from "./code-portrait";
import { useScan } from "./scan-provider";
import { Tracker, type Target } from "./tracker";

const { portrait } = identity;
const targets: Target[] = portrait
  ? [
      { at: 0.5, ...portrait.eyes },
      { at: 0.68, ...portrait.mouth },
      { at: 0.84, ...portrait.face },
    ]
  : [];

/** The portrait, built from falling code while the scan tracks it. It is a screen, so it stays dark in both themes. */
export function PortraitPlate() {
  const { progress } = useScan();
  const [tracking, setTracking] = useState(false);
  useMotionValueEvent(progress, "change", (value) => setTracking(value >= targets[0]?.at));

  return (
    <div className="dark-screen absolute inset-0 overflow-hidden bg-ground text-accent">
      {portrait ? (
        <div data-photo className="absolute inset-0">
          <CodePortrait
            levels={portrait.levels}
            label={`Portrait of ${identity.name}, drawn in letters and symbols`}
          />
          <div
            className="absolute top-0 left-0 h-full"
            style={{ aspectRatio: portrait.levels.columns / portrait.levels.rows }}
          >
            {tracking && <Tracker targets={targets} className="text-accent" />}
          </div>
        </div>
      ) : (
        <p className="absolute inset-0 grid place-items-center p-6">
          <EditableText value={todo("Add profile portrait")} />
        </p>
      )}

      <dl className="absolute top-3 right-3 hidden w-36 bg-ground/70 px-3 sm:block">
        {identity.facts.map((fact, index) => (
          <Fact key={fact.label} {...fact} at={0.5 + index * 0.14} />
        ))}
      </dl>

      <Timestamp />
      {/* Set in on the light theme, where white marks on the edge would look like notches. */}
      <div className="pointer-events-none absolute inset-0 light:inset-1.5">
        <Corners size="size-5" weight="border-2" />
      </div>
    </div>
  );
}

function Fact({ label, value, at }: { label: string; value: string; at: number }) {
  const { progress } = useScan();
  const scaleX = useTransform(progress, [at, at + 0.12], [0, 1]);
  return (
    <div className="relative py-1.5">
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
      className="absolute bottom-2.5 left-4 bg-ground/85 px-1.5 font-data text-[0.6875rem] text-ink tabular-nums"
    >
      {date} {time}
    </span>
  );
}
