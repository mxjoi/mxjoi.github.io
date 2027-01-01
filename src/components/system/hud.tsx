"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ScanLine } from "lucide-react";
import { useState } from "react";
import { useScan } from "@/components/profile/scan-provider";
import { personal } from "@/content/profile";

/** Repeats the interests until they are wider than the screen, so a short list leaves no gap. */
const listLength = personal.interests.reduce((total, interest) => total + interest.length + 8, 0);
const tickerItems = Array.from({ length: Math.ceil(250 / listLength) }, () => personal.interests).flat();

/** The bar along the bottom on desktop: a ticker, reading progress and a button for the ID card. */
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
    <div className="fixed right-2 bottom-0 left-68 z-30 hidden h-12 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-5 bg-ground pl-4 font-data text-[0.8125rem] lg:grid">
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

          <div aria-hidden className="w-44">
            <p className="flex justify-between text-muted">
              Record viewed <span className="text-ink tabular-nums">{percent}%</span>
            </p>
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-ink/10">
              <motion.span
                style={{ scaleX: scrollYProgress }}
                className="block h-full origin-left rounded-full bg-accent"
              />
            </span>
          </div>

          <button
            type="button"
            onClick={toggleCard}
            aria-expanded={isOpen}
            className="flex h-9 items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-medium transition-colors hover:bg-ink/7 aria-expanded:bg-ink/9"
          >
            <ScanLine aria-hidden className="size-4.5 text-accent" />
            ID scan
          </button>
    </div>
  );
}
