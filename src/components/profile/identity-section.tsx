"use client";

import { motion, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { EditableText } from "@/components/ui/editable-text";
import { identity } from "@/content/profile";
import { todo } from "@/content/types";
import { Masked } from "./masked";
import { ScanPortrait } from "./scan-portrait";
import { useScan } from "./scan-provider";
import { Verification } from "./verification";

const record = [
  { label: "Personnel ID", value: identity.personnelId },
  { label: "Classification", value: identity.classification },
  { label: "Status", value: identity.status, live: true },
];

export function IdentitySection() {
  const frame = useRef<HTMLDivElement>(null);
  const { progress } = useScan();
  const photoClip = useTransform(progress, (value) => `inset(0 0 ${(1 - value) * 100}% 0)`);

  return (
    <section
      id="identity"
      aria-labelledby="identity-name"
      className="relative isolate overflow-hidden lg:min-h-[calc(100svh-3.5rem)]"
    >
      <div className="absolute inset-0 -z-10">
        <ScanPortrait frame={frame} linesOnly={Boolean(identity.photo)} />
      </div>

      <div className="shell grid gap-x-12 lg:min-h-[calc(100svh-3.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="relative pt-6 lg:pt-10">
          <div ref={frame} className="relative mx-auto h-[21rem] sm:h-[26rem] lg:h-full lg:min-h-[36rem]">
            {identity.photo ? (
              <motion.div style={{ clipPath: photoClip }} className="absolute inset-0">
                <Image
                  src={identity.photo}
                  alt={`Portrait of ${identity.name}`}
                  fill
                  priority
                  sizes="(min-width: 64rem) 42vw, 100vw"
                  className="object-cover object-top contrast-110 grayscale-[70%]"
                />
              </motion.div>
            ) : (
              <p className="absolute bottom-3 left-0 lg:bottom-10">
                <EditableText value={todo("Add profile photograph")} />
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center gap-7 pt-8 pb-14 lg:gap-9 lg:py-14">
          <div>
            <Masked at={0.16} className="w-fit">
              <h1
                id="identity-name"
                className="font-display text-[clamp(4rem,10.5vw,10rem)] leading-[0.95] font-light tracking-[-0.07em]"
              >
                {identity.name}
              </h1>
            </Masked>
            <Masked at={0.34} className="mt-4 w-fit">
              <p className="font-display text-lg leading-snug text-accent sm:text-2xl">{identity.title}</p>
            </Masked>
          </div>

          <Masked at={0.44} className="max-w-[60ch]">
            <p className="text-base sm:text-lg">{identity.intro}</p>
          </Masked>

          <dl className="sheet sm:grid-cols-3">
            {record.map((item, index) => (
              <div
                key={item.label}
                className="flex items-baseline justify-between gap-4 px-4 py-3 sm:block sm:py-4"
              >
                <dt className="text-sm text-muted">{item.label}</dt>
                <dd className="mt-1">
                  <Masked at={0.56 + index * 0.07} className="w-fit">
                    <span className="flex items-center gap-2 font-data text-[0.9375rem]">
                      {item.live && <span aria-hidden className="size-2 bg-accent" />}
                      {item.value}
                    </span>
                  </Masked>
                </dd>
              </div>
            ))}
          </dl>

          <Verification />
        </div>
      </div>
    </section>
  );
}
