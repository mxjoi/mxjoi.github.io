"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Corners } from "@/components/ui/corners";
import { identity } from "@/content/profile";
import { HeadPlate } from "./head-plate";
import { PortraitPlate } from "./portrait-plate";
import { useScan } from "./scan-provider";
import { Typed } from "./typed";
import { Verification } from "./verification";

const record = [
  { label: "Personnel ID", value: identity.personnelId },
  { label: "Classification", value: identity.classification },
  { label: "Status", value: identity.status, live: true },
];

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
      className={`relative ${phase === "arriving" ? "card-waiting" : run > 0 ? "glitch-in" : ""}`}
    >
      <div className="relative border border-line/70 bg-ground/85 p-4 text-accent sm:p-5 lg:px-6 lg:py-5">
        <div aria-hidden className="residue pointer-events-none absolute inset-0" />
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
            <span aria-hidden className="title-glow font-data text-xl text-signal sm:text-3xl">
              {identity.personnelId.replace(/^\D+/, "")}
            </span>
            <h1
              id="identity-name"
              className="title-signal font-data text-[clamp(2.25rem,4vw,3.25rem)] leading-tight font-medium tracking-[0.06em]"
            >
              <Typed text={identity.name} from={0.05} to={0.2} />
            </h1>
          </div>

          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-5 sm:gap-x-6 lg:grid-cols-[minmax(0,13rem)_minmax(0,9rem)_minmax(0,1fr)]">
            <Labelled label="ID on file">
              <div className="relative h-48 sm:h-64 lg:h-[clamp(14rem,30svh,18rem)]">
                <HeadPlate />
              </div>
            </Labelled>

            <dl className="self-end sm:self-start sm:pt-7">
              {record.map((item, index) => (
                <div key={item.label} className="border-b border-line py-2 lg:py-2.5">
                  <dt className="text-[0.8125rem] text-muted">{item.label}</dt>
                  <dd className="mt-0.5 flex items-center gap-2 font-data text-sm font-medium">
                    {item.live && <span aria-hidden className="size-2 shrink-0 bg-accent" />}
                    <span>
                      <Typed text={item.value} from={0.2 + index * 0.1} to={0.34 + index * 0.1} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <Labelled label="Portrait" className="col-span-2 lg:col-span-1">
              <div className="relative h-64 sm:h-72 lg:h-[clamp(14rem,30svh,18rem)]">
                <PortraitPlate />
              </div>
            </Labelled>
          </div>

          <div className="mt-5 grid items-end gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
            <div>
              <p className="title-glow font-data text-base leading-snug font-medium text-accent sm:text-lg">
                <Typed text={identity.title} from={0.24} to={0.44} />
              </p>
              <p className="mt-2 max-w-[68ch] text-[0.9375rem] leading-relaxed">
                <Typed text={identity.intro} from={0.4} to={0.82} />
              </p>
            </div>
            <Verification />
          </div>
        </div>
      </div>
      {phase === "open" && run > 0 && (
        <div key={run} aria-hidden data-glitch className="glitch-bands absolute inset-0" />
      )}
    </div>
  );
}

function Labelled({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <p className="mb-2 text-[0.8125rem] leading-5 text-muted">{label}</p>
      {children}
    </div>
  );
}
