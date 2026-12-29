"use client";

import { useRef, useState } from "react";
import { Corners } from "@/components/ui/corners";
import { ProfileSection } from "@/components/ui/profile-section";
import { capabilities } from "@/content/profile";
import type { Capability, CapabilityId } from "@/content/types";
import { playCue } from "@/lib/sound";
import { CapabilityCard } from "./capability-card";

export function CapabilitiesSection() {
  const [openId, setOpenId] = useState<CapabilityId | null>(null);
  const tile = useRef<HTMLButtonElement>(null);
  const openItem = capabilities.find((item) => item.id === openId);

  const show = (id: CapabilityId) => {
    setOpenId(id);
    playCue("scan");
  };

  return (
    <ProfileSection id="capabilities" title="Technical capabilities">
      <div className="relative text-accent">
        <Corners />
        <ul className="grid gap-px border border-line bg-line grid-cols-2 text-ink lg:grid-cols-4">
          {capabilities.map((item) => (
            <li key={item.id} className="flex bg-panel">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  tile.current = event.currentTarget;
                  show(item.id);
                }}
                className="group relative flex min-h-24 flex-1 flex-col items-start gap-3 p-3.5 text-left sm:flex-row sm:gap-4 sm:p-5 transition-colors hover:bg-ink/10 focus-visible:-outline-offset-2 lg:min-h-40 lg:flex-col lg:justify-between"
              >
                <item.icon
                  aria-hidden
                  strokeWidth={1.4}
                  className="mt-0.5 size-6 shrink-0 text-accent transition-colors group-hover:text-signal lg:size-7"
                />
                <span className="flex flex-1 flex-col sm:block lg:flex-none">
                  <span className="block font-display text-sm leading-snug min-[360px]:text-[0.9375rem] sm:text-base">
                    {item.name}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{item.kind}</span>
                  <LinkMarks item={item} />
                </span>
                <span className="absolute inset-1.5 text-signal opacity-0 transition-opacity group-hover:opacity-100">
                  <Corners size="size-2.5" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {openItem && (
        <CapabilityCard item={openItem} origin={tile} onSelect={show} onClosed={() => setOpenId(null)} />
      )}
    </ProfileSection>
  );
}

/** One position per area, in list order: filled where the other area is used with this one. */
function LinkMarks({ item }: { item: Capability }) {
  return (
    <span aria-hidden className="mt-auto flex gap-1 pt-3 sm:mt-0">
      {capabilities.map((other) => (
        <span
          key={other.id}
          className={`h-2.5 w-1.5 ${
            other.id === item.id
              ? "bg-signal"
              : item.links.includes(other.id)
                ? "bg-accent/80"
                : "border border-muted/60"
          }`}
        />
      ))}
    </span>
  );
}
