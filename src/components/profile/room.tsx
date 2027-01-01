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
      className="pointer-events-none absolute inset-x-0 top-4 mix-blend-screen light:mix-blend-normal bottom-56 -z-1 lg:top-8 lg:bottom-0 lg:left-[18%]"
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
      className="absolute inset-x-5 bottom-6 sm:inset-x-7 sm:bottom-7"
    >
      <div>
        <h1
          id="identity-name"
          className="font-data text-[clamp(3.25rem,7vw,5.5rem)] leading-none font-bold tracking-tight"
        >
          <LiveText text={identity.name} />
        </h1>
        <p className="mt-3 font-data text-lg font-medium text-muted sm:text-xl">
          <LiveText text={identity.title} />
        </p>
        <button
          ref={openButton}
          type="button"
          onClick={open}
          className="button-primary mt-6 inline-flex min-h-12 items-center gap-3 px-6 font-medium"
        >
          <ScanLine aria-hidden className="size-5" />
          Open ID card
        </button>
      </div>
    </motion.div>
  );
}
