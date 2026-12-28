"use client";

import { useMotionValueEvent, type MotionValue } from "framer-motion";
import { useState } from "react";
import { LiveText } from "@/components/ui/live-text";
import { useScan } from "./scan-provider";

type Props = {
  text: string;
  /** Scan positions, from 0 to 1, between which the text is typed. */
  from: number;
  to: number;
  /** Follows the identity scan unless another progress value is given. */
  progress?: MotionValue<number>;
  /** Lets the letters react to the pointer once they are all typed. */
  live?: boolean;
};

/**
 * Types text in as the scan advances. Untyped letters keep their space, so the
 * layout never shifts, and screen readers get the whole text from the start. Once typed,
 * only one copy is left, so selecting and copying never gives the text twice.
 */
export function Typed({ text, from, to, progress, live }: Props) {
  const scan = useScan();
  const countAt = (value: number) =>
    Math.round(Math.min(1, Math.max(0, (value - from) / (to - from))) * text.length);
  const [count, setCount] = useState(0);
  useMotionValueEvent(progress ?? scan.progress, "change", (value) => setCount(countAt(value)));

  if (count === text.length) return <span data-typed>{live ? <LiveText text={text} /> : text}</span>;

  return (
    <>
      <span className="sr-only select-none">{text}</span>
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
