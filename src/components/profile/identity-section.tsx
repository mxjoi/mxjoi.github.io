"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMotionAllowed } from "@/lib/settings";
import { IdentityCard } from "./identity-card";
import { PointerLight, RoomFigure, RoomView, ScanConnector } from "./room";
import { useScan } from "./scan-provider";

/** The room, and the identity card that opens and closes in front of it. */
export function IdentitySection() {
  const { phase, opening } = useScan();
  const motionAllowed = useMotionAllowed();
  const isOpen = phase !== "closed";

  return (
    <section
      id="identity"
      aria-labelledby="identity-name"
      className="relative isolate flex min-h-[36rem] items-center overflow-hidden py-5 lg:min-h-[calc(100svh-3.5rem)] lg:pt-6 lg:pb-18"
    >
      <PointerLight />
      <AnimatePresence>{phase !== "open" && <RoomFigure key="figure" />}</AnimatePresence>
      <AnimatePresence>{isOpen && <ScanConnector key="connector" />}</AnimatePresence>

      <AnimatePresence mode="wait">
        {isOpen ? (
          <div key={`card-${opening}`} className="shell">
            <motion.div
              className="card-width relative mx-auto"
              exit={{
                clipPath: [
                  "inset(0% 0% 0% 0%)",
                  "inset(9% 0% 24% 0%)",
                  "inset(38% 0% 44% 0%)",
                  "inset(50% 0% 50% 0%)",
                ],
                x: [0, -12, 9, 0],
                filter: ["brightness(1)", "brightness(1.5)", "brightness(1.35)", "brightness(1.6)"],
              }}
              transition={{ duration: motionAllowed ? 0.34 : 0, ease: "linear" }}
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
