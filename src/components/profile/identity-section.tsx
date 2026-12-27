"use client";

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

export function IdentitySection() {
  const { run } = useScan();

  return (
    <section
      id="identity"
      aria-labelledby="identity-name"
      className="relative flex items-center py-5 lg:min-h-[calc(100svh-3.5rem)] lg:pt-6 lg:pb-18"
    >
      <div className="shell">
        <div data-turn={run % 2 ? "odd" : "even"} className={`relative ${run > 0 ? "glitch-in" : ""}`}>
          <div className="relative border border-line/70 bg-ground/85 p-4 text-accent sm:p-6 lg:px-8 lg:py-6">
            <div aria-hidden className="residue pointer-events-none absolute inset-0" />
            <Corners />

            <div className="relative text-ink">
              <p className="border-b border-signal/50 pb-2.5 font-data text-sm font-medium tracking-[0.28em] text-signal uppercase">
                Personnel file
              </p>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-6">
                <span aria-hidden className="title-glow font-data text-2xl text-signal sm:text-4xl lg:text-[3.25rem]">
                  {identity.personnelId.replace(/^\D+/, "")}
                </span>
                <h1
                  id="identity-name"
                  className="title-signal font-data text-[clamp(3rem,6.5vw,5.25rem)] leading-tight font-medium tracking-[0.06em]"
                >
                  <Typed text={identity.name} from={0.05} to={0.2} />
                </h1>
              </div>

              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-5 sm:gap-x-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,9.5rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,19rem)_minmax(0,12rem)_minmax(0,1fr)]">
                <Labelled label="ID on file">
                  <div className="relative h-56 sm:h-80 lg:h-[clamp(17rem,39svh,25rem)]">
                    <HeadPlate />
                  </div>
                </Labelled>

                <dl className="self-end sm:self-start sm:pt-7">
                  {record.map((item, index) => (
                    <div key={item.label} className="border-b border-line py-2.5 sm:py-3.5">
                      <dt className="text-[0.8125rem] text-muted">{item.label}</dt>
                      <dd className="mt-0.5 flex items-center gap-2 font-data text-sm font-medium xl:text-base">
                        {item.live && <span aria-hidden className="size-2 shrink-0 bg-accent" />}
                        <span>
                          <Typed text={item.value} from={0.2 + index * 0.1} to={0.34 + index * 0.1} />
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>

                <Labelled label="Portrait" className="col-span-2 lg:col-span-1">
                  <div className="relative h-80 lg:h-[clamp(17rem,39svh,25rem)]">
                    <PortraitPlate />
                  </div>
                </Labelled>
              </div>

              <div className="mt-6 grid items-end gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
                <div>
                  <p className="title-glow font-data text-lg leading-snug font-medium text-accent sm:text-xl">
                    <Typed text={identity.title} from={0.24} to={0.44} />
                  </p>
                  <p className="mt-2.5 max-w-[68ch] leading-relaxed">
                    <Typed text={identity.intro} from={0.4} to={0.82} />
                  </p>
                </div>
                <Verification />
              </div>
            </div>
          </div>
          {run > 0 && <div key={run} aria-hidden data-glitch className="glitch-bands absolute inset-0" />}
        </div>
      </div>
    </section>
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
