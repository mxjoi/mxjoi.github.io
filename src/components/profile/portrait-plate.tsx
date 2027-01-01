"use client";

import { useMotionValueEvent } from "framer-motion";
import { useState } from "react";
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
    <div className="dark-screen absolute inset-0 overflow-hidden rounded-2xl bg-ground text-accent">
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
            {tracking && <Tracker targets={targets} className="text-signal" />}
          </div>
        </div>
      ) : (
        <p className="absolute inset-0 grid place-items-center p-6">
          <EditableText value={todo("Add profile portrait")} />
        </p>
      )}

      <Timestamp />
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
      className="absolute right-3 bottom-3 rounded-md bg-ground/85 px-2 py-0.5 font-data text-[0.6875rem] text-ink tabular-nums"
    >
      {date} {time}
    </span>
  );
}
