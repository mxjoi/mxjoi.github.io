"use client";

import { motion, useTransform } from "framer-motion";
import { ScanLine } from "lucide-react";
import { useEffect, useRef } from "react";
import { identity } from "@/content/profile";
import { usePointer } from "@/lib/pointer";
import { HeadCanvas } from "./head-canvas";
import { useScan } from "./scan-provider";

/** A soft light in the fog that follows the mouse. Decorative. */
export function PointerLight() {
  const { x, y } = usePointer();
  const left = useTransform(x, (value) => `${value * 50}%`);
  const top = useTransform(y, (value) => `${value * 50}%`);
  return (
    <motion.div
      aria-hidden
      data-pointer-light
      style={{ x: left, y: top }}
      className="pointer-light pointer-events-none absolute inset-0 -z-2 hidden [@media(hover:hover)]:block"
    />
  );
}

/** A figure standing in the fog. It turns, nods and leans towards the mouse. Decorative. */
export function RoomFigure() {
  const { x, y } = usePointer();
  const leanX = useTransform(x, (value) => value * 34);
  const leanY = useTransform(y, (value) => value * 14);
  return (
    <motion.div
      aria-hidden
      data-figure
      initial={false}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="pointer-events-none absolute inset-x-0 bottom-0 -z-1 h-[82%] mask-b-from-60%"
    >
      <motion.div
        data-lean
        style={{ x: leanX, y: leanY }}
        className="absolute inset-y-0 left-1/2 aspect-square -translate-x-1/2"
      >
        <HeadCanvas silhouette />
      </motion.div>
    </motion.div>
  );
}

/** What remains when the card is closed: the name, and a way to open the card again. */
export function RoomView() {
  const { open, touched } = useScan();
  const openButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (touched && document.activeElement === document.body) {
      openButton.current?.focus({ preventScroll: true });
    }
  }, [touched]);

  return (
    <motion.div
      data-room
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="absolute inset-x-0 bottom-8 lg:bottom-24"
    >
      <div className="shell">
        <h1
          id="identity-name"
          className="title-signal font-data text-[clamp(2.75rem,7vw,5.5rem)] leading-none font-medium tracking-[0.06em]"
        >
          {identity.name}
        </h1>
        <p className="mt-3 font-data text-base sm:text-lg">{identity.title}</p>
        <button
          ref={openButton}
          type="button"
          onClick={open}
          className="button-primary mt-6 inline-flex min-h-12 items-center gap-3 px-6 font-display font-medium"
        >
          <ScanLine aria-hidden className="size-5" />
          Open ID card
        </button>
      </div>
    </motion.div>
  );
}

/** A line of light from the "ID scan" button in the bottom bar up to the card. */
export function ScanConnector() {
  const draw = { duration: 0.4, ease: "easeOut" } as const;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 bottom-12 hidden xl:block">
      <div className="shell relative h-full text-accent">
        <div className="card-gap absolute top-1/2 bottom-0">
          <motion.span
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            exit={{ opacity: 0 }}
            transition={draw}
            className="absolute inset-y-0 right-0 w-px origin-bottom bg-current opacity-60"
          />
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ...draw, delay: 0.38 }}
            className="absolute inset-x-0 top-0 h-px origin-right bg-current opacity-60"
          />
          <motion.span
            initial={{ top: "100%", opacity: 1 }}
            animate={{ top: "0%", opacity: 0 }}
            transition={{ top: draw, opacity: { delay: 0.45, duration: 0.3 } }}
            className="absolute -right-1 size-2 rounded-full bg-white shadow-[0_0_1rem_0.35rem_currentColor]"
          />
        </div>
      </div>
    </div>
  );
}
