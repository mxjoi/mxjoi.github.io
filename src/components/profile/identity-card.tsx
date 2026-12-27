"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Corners } from "@/components/ui/corners";
import { identity } from "@/content/profile";
import { PortraitPlate } from "./portrait-plate";
import { useScan } from "./scan-provider";
import { Typed } from "./typed";
import { Verification } from "./verification";

/** The identity record. It opens with a scan and can be closed to show the room. */
export function IdentityCard() {
  const { run, phase, touched, close } = useScan();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // The button that opened the card may be gone, which would leave keyboard users nowhere.
    if (touched && document.activeElement === document.body) {
      closeButton.current?.focus({ preventScroll: true });
    }
  }, [touched]);

  return (
    <div
      data-turn={run % 2 ? "odd" : "even"}
      data-card
      className={`relative ${phase === "arriving" ? "card-waiting" : run > 0 ? "card-open" : ""}`}
    >
      <div className="relative border border-line/70 bg-ground/85 p-4 text-accent sm:p-5 lg:px-6 lg:py-5">
        <Corners />

        <div className="relative text-ink">
          <div className="flex items-center justify-between border-b border-signal/50">
            <p className="font-data text-xs font-medium tracking-[0.28em] text-signal uppercase">
              Personnel file
            </p>
            <button
              ref={closeButton}
              type="button"
              aria-label="Close ID card"
              onClick={close}
              className="-mr-3 grid size-11 place-items-center text-signal transition-colors hover:text-ink focus-visible:-outline-offset-4"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-4">
            <h1
              id="identity-name"
              className="title-signal font-data text-[clamp(2.25rem,4vw,3.25rem)] leading-tight font-medium tracking-[0.06em]"
            >
              <Typed text={identity.name} from={0.05} to={0.2} />
            </h1>
          </div>

          <div className="mt-3">
            <Labelled label="Portrait">
              <div className="relative h-[clamp(9.5rem,24svh,16rem)] sm:h-72 lg:h-[clamp(12rem,23svh,17rem)]">
                <PortraitPlate />
              </div>
            </Labelled>
          </div>

          <div className="mt-4 grid items-end gap-x-8 gap-y-4 sm:mt-5 sm:gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,16.5rem)]">
            <div>
              <p className="title-glow font-data text-base leading-snug font-medium text-accent sm:text-lg">
                <Typed text={identity.title} from={0.24} to={0.44} />
              </p>
              <div className="mt-2 max-w-[68ch] space-y-2 text-[0.9375rem] leading-relaxed lg:text-sm lg:leading-normal">
                {identity.intro.map((paragraph, index, { length }) => (
                  <p key={paragraph}>
                    <Typed
                      text={paragraph}
                      from={0.4 + (index / length) * 0.42}
                      to={0.4 + ((index + 1) / length) * 0.42}
                    />
                  </p>
                ))}
              </div>
            </div>
            {/* First on phones, where the text below it is longer than the screen. */}
            <div className="max-sm:order-first">
              <Verification />
            </div>
          </div>
        </div>
      </div>
      {phase === "open" && run > 0 && (
        <div key={run} aria-hidden data-glitch className="glitch-bands absolute inset-0" />
      )}
    </div>
  );
}

function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[0.8125rem] leading-5 text-muted max-sm:sr-only">{label}</p>
      {children}
    </div>
  );
}
