"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { identity } from "@/content/profile";
import { PortraitPlate } from "./portrait-plate";
import { useScan } from "./scan-provider";
import { Typed } from "./typed";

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
      className={`relative flex w-full flex-col bg-panel p-5 sm:p-7 ${phase === "arriving" ? "card-waiting" : run > 0 ? "card-open" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <h1
          id="identity-name"
          className="font-data text-[clamp(2.25rem,3.4vw,3rem)] leading-none font-bold tracking-tight"
        >
          <Typed text={identity.name} from={0.05} to={0.2} live />
        </h1>
        <button
          ref={closeButton}
          type="button"
          aria-label="Close ID card"
          onClick={close}
          className="-mt-1.5 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-ink/7 hover:text-ink"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-3">
        {identity.facts.map(({ icon: Icon, label, value }) => (
          <div key={label} className="max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-4">
            <dt className="flex shrink-0 items-center gap-2 text-[0.9375rem] text-muted">
              <Icon aria-hidden className="size-4 text-ink" strokeWidth={1.9} />
              {label}
            </dt>
            <dd className="font-medium max-sm:text-right sm:mt-1 sm:text-lg sm:leading-snug">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="relative mt-5 min-h-[clamp(12rem,30svh,18rem)] grow">
        <PortraitPlate />
      </div>

      <p className="mt-5 font-data text-lg leading-snug font-semibold">
        <Typed text={identity.title} from={0.24} to={0.44} live />
      </p>
      <p className="mt-1.5 max-w-[88ch] text-[0.9375rem] leading-relaxed text-muted">
        <Typed text={identity.intro} from={0.4} to={0.82} />
      </p>

      {phase === "open" && run > 0 && (
        <div key={run} aria-hidden data-glitch className="glitch-bands absolute inset-0" />
      )}
    </div>
  );
}
