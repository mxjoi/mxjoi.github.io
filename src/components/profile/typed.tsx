"use client";

import { useMotionValueEvent } from "framer-motion";
import { useState } from "react";
import { useScan } from "./scan-provider";

type Props = {
  text: string;
  /** Scan positions, from 0 to 1, between which the text is typed. */
  from: number;
  to: number;
};

/**
 * Types text in as the scan advances. Untyped letters keep their space, so the
 * layout never shifts, and screen readers get the whole text from the start.
 */
export function Typed({ text, from, to }: Props) {
  const { progress } = useScan();
  const countAt = (value: number) =>
    Math.round(Math.min(1, Math.max(0, (value - from) / (to - from))) * text.length);
  const [count, setCount] = useState(0);
  useMotionValueEvent(progress, "change", (value) => setCount(countAt(value)));

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, count)}
        {count > 0 && count < text.length && (
          <span className="relative">
            <span className="absolute top-[0.12em] left-[0.06em] h-[1em] w-[0.5em] bg-accent" />
          </span>
        )}
        <span data-untyped className="opacity-0">
          {text.slice(count)}
        </span>
      </span>
    </>
  );
}
