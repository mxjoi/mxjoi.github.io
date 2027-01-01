"use client";

import { useRef, useState } from "react";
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
      <ul className="card grid grid-cols-2 gap-2 p-3 sm:p-5 xl:grid-cols-4">
        {capabilities.map((item) => (
          <li key={item.id} className="flex">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={(event) => {
                tile.current = event.currentTarget;
                show(item.id);
              }}
              className="tile flex min-h-32 flex-1 flex-col items-start gap-3 p-4 text-left"
            >
              <item.icon aria-hidden strokeWidth={1.75} className="size-5 shrink-0 text-muted" />
              <span>
                <span className="block text-[0.9375rem] leading-snug font-medium sm:text-base">{item.name}</span>
                <span className="mt-0.5 block text-sm text-muted">{item.kind}</span>
              </span>
              <LinkMarks item={item} />
            </button>
          </li>
        ))}
      </ul>

      {openItem && (
        <CapabilityCard item={openItem} origin={tile} onSelect={show} onClosed={() => setOpenId(null)} />
      )}
    </ProfileSection>
  );
}

/** One position per area, in list order: filled where the other area is used with this one. */
function LinkMarks({ item }: { item: Capability }) {
  return (
    <span aria-hidden className="mt-auto flex gap-1 pt-1">
      {capabilities.map((other) => (
        <span
          key={other.id}
          className={`h-3 w-1.5 rounded-xs ${
            other.id === item.id
              ? "bg-accent"
              : item.links.includes(other.id)
                ? "bg-sky"
                : "bg-ink/8"
          }`}
        />
      ))}
    </span>
  );
}
