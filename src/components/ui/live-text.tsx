"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useMotionAllowed } from "@/lib/settings";

const GLYPHS = "0123456789#*+abdefhknrxz";
/** How many letters on each side of the pointer react. */
const REACH = 2.6;
const FADE_MS = 650;
const SWAP_MS = 80;

type Box = { left: number; top: number; width: number; height: number };
type Letter = Box & { glyph: string; heat: number };

/**
 * A title whose letters turn into code under the pointer, then settle back. The real text
 * stays in place throughout, for screen readers and for its size. The changing letters are
 * only a copy on top of it, each held where the real letter is, so nothing shifts.
 */
export function LiveText({ text }: { text: string }) {
  const motionAllowed = useMotionAllowed();
  const real = useRef<HTMLSpanElement>(null);
  const heat = useRef<number[]>([]);
  const boxes = useRef<Box[]>([]);
  const frame = useRef(0);
  const [letters, setLetters] = useState<Letter[] | null>(null);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const run = () => {
    let last = performance.now();
    let swapped = 0;
    let glyphs: string[] = [];
    const step = (now: number) => {
      const faded = (now - last) / FADE_MS;
      last = now;
      heat.current = heat.current.map((value) => Math.max(0, value - faded));
      if (!heat.current.some(Boolean)) {
        frame.current = 0;
        setLetters(null);
        return;
      }
      if (now - swapped > SWAP_MS) {
        swapped = now;
        glyphs = [...text].map(() => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      }
      setLetters(
        [...text].map((letter, index) => {
          const value = heat.current[index] ?? 0;
          return { ...boxes.current[index], glyph: letter !== " " && value > 0.4 ? glyphs[index] : letter, heat: value };
        }),
      );
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const react = (event: PointerEvent) => {
    const node = real.current?.firstChild;
    if (!motionAllowed || !node) return;
    const range = document.createRange();
    const frameBox = event.currentTarget.getBoundingClientRect();
    heat.current = [...text].map((_, index) => {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const box = range.getBoundingClientRect();
      boxes.current[index] = {
        left: box.left - frameBox.left,
        top: box.top - frameBox.top,
        width: box.width,
        height: box.height,
      };
      const across = (event.clientX - (box.left + box.width / 2)) / (box.width || 1);
      const down = (event.clientY - (box.top + box.height / 2)) / (box.height || 1);
      const near = 1 - Math.hypot(across / REACH, down);
      return Math.max(heat.current[index] ?? 0, Math.min(1, near * 1.6));
    });
    if (!frame.current && heat.current.some((value) => value > 0)) run();
  };

  return (
    <span data-live className="relative inline-block" onPointerDown={react} onPointerMove={react}>
      <span ref={real} className={letters ? "opacity-0" : undefined}>
        {text}
      </span>
      {letters && (
        <span
          aria-hidden
          data-live-copy
          className="pointer-events-none absolute inset-0 select-none"
        >
          {letters.map((letter, index) => (
            <span
              key={index}
              className="absolute text-center whitespace-pre"
              style={{
                left: letter.left,
                top: letter.top,
                width: letter.width,
                height: letter.height,
                lineHeight: `${letter.height}px`,
                color: `color-mix(in srgb, var(--signal) ${Math.round(letter.heat * 100)}%, currentColor)`,
              }}
            >
              {letter.glyph}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
