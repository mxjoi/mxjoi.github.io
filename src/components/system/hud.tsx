"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ScanLine } from "lucide-react";
import { useState } from "react";
import { useScan } from "@/components/profile/scan-provider";
import { personal } from "@/content/profile";

/** Repeats the interests until they are wider than the screen, so a short list leaves no gap. */
const listLength = personal.interests.reduce((total, interest) => total + interest.length + 8, 0);
const tickerItems = Array.from({ length: Math.ceil(250 / listLength) }, () => personal.interests).flat();

/** Desktop frame around the page: edge marks, a ticker and reading progress. */
export function Hud() {
  const { phase, open, close, replay } = useScan();
  const isOpen = phase !== "closed";

  // Works like a switch at the top of the page. Further down, it returns to the card.
  const toggleCard = () => {
    const atTop = window.scrollY < window.innerHeight * 0.5;
    if (atTop && isOpen) return close();
    window.scrollTo({ top: 0 });
    if (isOpen) replay();
    else open();
  };
  const { scrollYProgress } = useScroll();
  const [percent, setPercent] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (value) => setPercent(Math.round(value * 100)));

  return (
    <div className="hidden lg:block">
      <div aria-hidden className="pointer-events-none fixed inset-x-3 top-17 bottom-15 z-20 text-accent/45">
        <span className="absolute top-0 left-0 h-24 w-3 border-t border-l border-current" />
        <span className="absolute top-0 right-0 h-24 w-3 border-t border-r border-current" />
        <span className="absolute bottom-0 left-0 h-24 w-3 border-b border-l border-current" />
        <span className="absolute right-0 bottom-0 h-24 w-3 border-r border-b border-current" />
        <span className="ruler absolute inset-y-[28%] left-0 w-1.5" />
        <span className="ruler absolute inset-y-[28%] right-0 w-1.5" />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ground/97">
        <div className="shell grid h-12 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-6 font-data text-xs">
          <div aria-hidden className="ticker overflow-hidden whitespace-nowrap text-muted">
            <div className="ticker-track inline-flex">
              {[0, 1].map((copy) => (
                <span key={copy}>
                  {tickerItems.map((interest, index) => (
                    <span key={index}>
                      {interest}
                      <span className="mx-5 text-accent">{"///"}</span>
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>

          <div aria-hidden className="w-52 border-x border-line px-5">
            <p className="flex justify-between text-muted">
              Record viewed <span className="text-ink tabular-nums">{percent}%</span>
            </p>
            <motion.span
              style={{ scaleX: scrollYProgress }}
              className="mt-1 block h-0.5 origin-left bg-accent"
            />
          </div>

          <button
            type="button"
            onClick={toggleCard}
            aria-expanded={isOpen}
            className="flex h-9 items-center gap-2 border border-line px-4 tracking-[0.14em] uppercase transition-[color,border-color,box-shadow] hover:border-signal hover:text-signal aria-expanded:border-accent aria-expanded:shadow-[0_0_1rem_color-mix(in_srgb,var(--accent)_35%,transparent)]"
          >
            <ScanLine aria-hidden className="size-4" />
            ID scan
          </button>
        </div>
      </div>
    </div>
  );
}
