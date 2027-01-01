"use client";

import { motion } from "framer-motion";
import { ScanLine } from "lucide-react";
import { useEffect, useRef } from "react";
import { LiveText } from "@/components/ui/live-text";
import { identity } from "@/content/profile";
import { useScan } from "./scan-provider";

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
      className="absolute inset-0 grid place-items-center p-6 text-center"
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
