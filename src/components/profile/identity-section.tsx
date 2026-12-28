"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMotionAllowed } from "@/lib/settings";
import { IdentityCard } from "./identity-card";
import { PointerTrail } from "./pointer-trail";
import { RoomFigure, RoomView, ScanConnector } from "./room";
import { useScan } from "./scan-provider";

/** The room, and the identity card that opens and closes in front of it. */
export function IdentitySection() {
  const { phase, opening } = useScan();
  const motionAllowed = useMotionAllowed();
  const isOpen = phase !== "closed";

  return (
    // overflow-clip, not hidden: a hidden overflow can still be scrolled by focus, which moves the text.
    // Sideways swipes draw the trail. Without touch-pan-y, some phones would read them as "go back".
    <section
      id="identity"
      aria-labelledby="identity-name"
      className="relative isolate flex touch-pan-y touch-pinch-zoom min-h-[36rem] items-center overflow-clip py-5 lg:min-h-[calc(100svh-3.5rem)] lg:pt-6 lg:pb-18"
    >
      <PointerTrail />
      <AnimatePresence>{phase !== "open" && <RoomFigure key="figure" />}</AnimatePresence>
      <AnimatePresence>{isOpen && <ScanConnector key="connector" />}</AnimatePresence>

      <AnimatePresence mode="wait">
        {isOpen ? (
          <div key={`card-${opening}`} className="shell">
            <motion.div
              className="card-width relative mx-auto"
              exit={{ clipPath: ["inset(0% 0% 0% 0%)", "inset(50% 0% 50% 0%)"], filter: "brightness(1.35)" }}
              transition={{ duration: motionAllowed ? 0.32 : 0, ease: "easeInOut" }}
            >
              <IdentityCard />
            </motion.div>
          </div>
        ) : (
          <RoomView key="room" />
        )}
      </AnimatePresence>
    </section>
  );
}
