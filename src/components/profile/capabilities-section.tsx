"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Corners } from "@/components/ui/corners";
import { EditableText } from "@/components/ui/editable-text";
import { ProfileSection } from "@/components/ui/profile-section";
import { capabilities } from "@/content/profile";
import { todo, type Capability, type CapabilityId } from "@/content/types";
import { playCue } from "@/lib/sound";
import { Hologram } from "./hologram";

export function CapabilitiesSection() {
  const [selectedId, setSelectedId] = useState<CapabilityId>(capabilities[0].id);
  const selected = capabilities.find((item) => item.id === selectedId) ?? capabilities[0];

  return (
    <ProfileSection
      id="capabilities"
      title="Technical capabilities"
      description="Select an area to see its tools. The marks show which of the ten areas it is used with. They are not skill ratings."
    >
      <div className="relative text-accent">
        <Corners />
        <div className="grid gap-px border border-line bg-line text-ink lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <ul className="grid gap-px sm:grid-cols-2">
            {capabilities.map((item) => {
              const isSelected = item.id === selected.id;
              const isLinked = selected.links.includes(item.id);
              const Icon = item.icon;
              return (
                <li key={item.id} className="flex flex-col bg-panel">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedId(item.id);
                      playCue("tick");
                    }}
                    className={`relative flex min-h-24 flex-1 items-start gap-4 p-5 text-left transition-colors focus-visible:-outline-offset-2 ${
                      isSelected ? "bg-line/55" : "hover:bg-line/35"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="capability-marker"
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-[3px] bg-signal"
                        transition={{ duration: 0.25 }}
                      />
                    )}
                    <Icon
                      aria-hidden
                      strokeWidth={1.4}
                      className={`mt-0.5 size-6 shrink-0 transition-colors ${
                        isSelected ? "text-signal" : isLinked ? "text-accent" : "text-muted"
                      }`}
                    />
                    <span className="flex-1">
                      <span className="block font-display leading-snug">{item.name}</span>
                      <span className="mt-0.5 block text-sm text-muted">{item.kind}</span>
                      <LinkMarks item={item} />
                    </span>
                  </button>
                  {isSelected && (
                    <div className="border-t border-line p-5 sm:hidden">
                      <Detail item={item} heading="h3" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="hidden bg-panel p-8 sm:block" aria-live="polite">
            <div className="lg:sticky lg:top-24">
              <Hologram icon={selected.icon} projection={selected.id} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selected.id}
                  initial={{ clipPath: "inset(0 0 100% 0)" }}
                  animate={{ clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                >
                  <h3 className="title-glow mb-4 font-data text-lg leading-snug font-bold tracking-[0.12em] text-accent uppercase">
                    {selected.name}
                  </h3>
                  <Detail item={selected} heading="h4" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </ProfileSection>
  );
}

/** Ten positions in list order: filled where the other area is used with this one. */
function LinkMarks({ item }: { item: Capability }) {
  return (
    <span aria-hidden className="mt-3 flex gap-1">
      {capabilities.map((other) => (
        <span
          key={other.id}
          className={`h-2.5 w-1.5 ${
            other.id === item.id
              ? "bg-signal"
              : item.links.includes(other.id)
                ? "bg-accent/80"
                : "border border-line"
          }`}
        />
      ))}
    </span>
  );
}

function Detail({ item, heading: Heading }: { item: Capability; heading: "h3" | "h4" }) {
  const linked = capabilities.filter((other) => item.links.includes(other.id));
  return (
    <div className="space-y-6">
      <p>{item.summary}</p>
      <div>
        <Heading className="mb-2 text-sm text-muted">Tools</Heading>
        {item.tools.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {item.tools.map((tool) => (
              <li
                key={tool}
                className="border border-line bg-ground/60 px-2.5 py-1 font-data text-[0.8125rem]"
              >
                {tool}
              </li>
            ))}
          </ul>
        ) : (
          <EditableText value={todo("Add the tools you use here")} />
        )}
      </div>
      <div>
        <Heading className="mb-2 text-sm text-muted">Used with</Heading>
        <ul className="space-y-1 text-[0.9375rem]">
          {linked.map((other) => (
            <li key={other.id} className="flex items-center gap-2.5">
              <span aria-hidden className="h-2.5 w-1.5 bg-accent/80" />
              {other.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
