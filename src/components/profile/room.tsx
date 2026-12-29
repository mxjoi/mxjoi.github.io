"use client";

import { motion, useTransform } from "framer-motion";
import { ScanLine } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { LiveText } from "@/components/ui/live-text";
import { identity } from "@/content/profile";
import { usePointer } from "@/lib/pointer";
import { useScan } from "./scan-provider";

/** The knight. It tilts and leans towards the mouse, and in the dark theme its black lets the trail show through. Decorative. */
export function RoomFigure() {
  const { x, y } = usePointer();
  const leanX = useTransform(x, (value) => value * 34);
  const leanY = useTransform(y, (value) => value * 14);
  const turn = useTransform(x, (value) => value * 18);
  const nod = useTransform(y, (value) => value * -10);
  return (
    <motion.div
      aria-hidden
      data-figure
      initial={false}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="pointer-events-none absolute inset-x-0 top-4 mix-blend-screen light:mix-blend-normal bottom-56 -z-1 lg:top-10 lg:bottom-12 lg:left-[12%]"
    >
      <motion.div
        data-lean
        style={{ x: leanX, y: leanY, rotateX: nod, rotateY: turn, transformPerspective: 900 }}
        className="absolute inset-0"
      >
        <Image
          src="/knight.webp"
          alt=""
          fill
          priority
          draggable={false}
          className="mask-b-from-82% object-contain object-bottom"
        />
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
          className="font-data text-[clamp(3.25rem,8vw,6.5rem)] leading-none font-semibold tracking-tight text-accent"
        >
          <LiveText text={identity.name} />
        </h1>
        <p className="mt-3 font-data text-lg font-medium text-signal sm:text-xl">
          <LiveText text={identity.title} />
        </p>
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
