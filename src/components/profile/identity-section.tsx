"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LiveText } from "@/components/ui/live-text";
import { sectionOf } from "@/content/sections";
import { useMotionAllowed } from "@/lib/settings";
import { IdentityCard } from "./identity-card";
import { PointerTrail } from "./pointer-trail";
import { RoomFigure, RoomView } from "./room";
import { useScan } from "./scan-provider";
import { StartCard } from "./start-card";
import { Verification } from "./verification";

const { icon: Icon, label } = sectionOf("identity");

/** The room, the identity card that opens and closes in front of it, and two smaller cards beside them. */
export function IdentitySection() {
  const { phase, opening } = useScan();
  const motionAllowed = useMotionAllowed();
  const isOpen = phase !== "closed";

  return (
    <section id="identity" aria-labelledby="identity-name" className="shell pt-5 pb-7 lg:pt-6 lg:pb-9">
      <p className="mb-5 flex items-center gap-2.5 font-display text-xl leading-tight font-semibold lg:text-[1.375rem]">
        <Icon aria-hidden className="size-6 shrink-0 text-accent" strokeWidth={1.75} />
        <LiveText text={label} />
      </p>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        {/* overflow-clip, not hidden: a hidden overflow can still be scrolled by focus, which moves the text.
            Sideways swipes draw the trail. Without touch-pan-y, some phones would read them as "go back". */}
        <div
          data-stage
          className="card relative isolate flex min-h-[36rem] touch-pan-y touch-pinch-zoom overflow-clip lg:min-h-[calc(100svh-9.5rem)]"
        >
          <PointerTrail />
          <AnimatePresence>{phase !== "open" && <RoomFigure key="figure" />}</AnimatePresence>

          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key={`card-${opening}`}
                className="flex w-full"
                exit={{ clipPath: ["inset(0% 0% 0% 0%)", "inset(50% 0% 50% 0%)"], filter: "brightness(1.05)" }}
                transition={{ duration: motionAllowed ? 0.32 : 0, ease: "easeInOut" }}
              >
                <IdentityCard />
              </motion.div>
            ) : (
              <RoomView key="room" />
            )}
          </AnimatePresence>
        </div>

        <div className="grid content-start gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <Verification />
          <StartCard />
        </div>
      </div>
    </section>
  );
}
