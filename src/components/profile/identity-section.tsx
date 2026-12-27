"use client";

import { EditableText } from "@/components/ui/editable-text";
import { Corners } from "@/components/ui/corners";
import { identity } from "@/content/profile";
import { todo } from "@/content/types";
import { Atmosphere } from "./atmosphere";
import { IdentityPlate } from "./identity-plate";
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
      className="relative isolate flex items-center py-5 lg:min-h-[calc(100svh-3.5rem)] lg:py-10"
    >
      <Atmosphere />
      <div className="shell">
        {/* A new key restarts the opening glitch each time the scan runs. */}
        <div key={run} className={`relative ${run > 0 ? "glitch-in" : ""}`}>
          <div className="relative grid gap-x-10 border border-line/70 bg-ground/80 p-4 text-accent sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:p-8 xl:gap-x-14">
            <Corners />

            <div className="flex flex-col gap-3">
              <div className="flex-1">
                <IdentityPlate />
              </div>
              {!identity.photo && (
                <p>
                  <EditableText value={todo("Add profile photograph")} />
                </p>
              )}
            </div>

            <div className="flex flex-col justify-center gap-7 pt-8 text-ink lg:gap-9 lg:py-4">
              <div>
                <h1
                  id="identity-name"
                  className="w-fit font-display text-[clamp(4rem,10vw,9.25rem)] leading-[0.95] font-light tracking-[-0.07em]"
                >
                  <Typed text={identity.name} from={0.08} to={0.24} />
                </h1>
                <p className="mt-4 font-display text-lg leading-snug text-accent sm:text-2xl">
                  <Typed text={identity.title} from={0.22} to={0.4} />
                </p>
              </div>

              <p className="max-w-[60ch] text-base sm:text-lg">
                <Typed text={identity.intro} from={0.36} to={0.7} />
              </p>

              <dl className="sheet sm:grid-cols-3">
                {record.map((item, index) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-4 px-4 py-3 sm:block sm:py-4"
                  >
                    <dt className="text-sm text-muted">{item.label}</dt>
                    <dd className="flex items-center gap-2 font-data text-[0.9375rem] sm:mt-1">
                      {item.live && <span aria-hidden className="size-2 bg-accent" />}
                      <span>
                        <Typed text={item.value} from={0.66 + index * 0.07} to={0.76 + index * 0.07} />
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>

              <Verification />
            </div>
          </div>
          {run > 0 && <div aria-hidden data-glitch className="glitch-bands absolute inset-0" />}
        </div>
      </div>
    </section>
  );
}
