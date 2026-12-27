"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { EditableText } from "@/components/ui/editable-text";
import { ProfileSection } from "@/components/ui/profile-section";
import { footprint, writeUps } from "@/content/profile";
import { isPlaceholder, todo, type FootprintEntry, type FootprintKind } from "@/content/types";
import { useMotionAllowed } from "@/lib/settings";
import { playCue } from "@/lib/sound";

type Filter = FootprintKind | "all";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "cve", label: "CVEs" },
  { id: "project", label: "Projects" },
  { id: "write-up", label: "Write-ups" },
];
const kindLabel: Record<FootprintKind, string> = { cve: "CVE", project: "Project", "write-up": "Write-up" };

/** Taken from the write-up list, so each write-up is only entered once. */
const writeUpEntries = writeUps.flatMap(({ name, entries }): FootprintEntry[] =>
  entries.length > 0
    ? entries.map((entry) => ({ ...entry, id: entry.href, kind: "write-up", context: name }))
    : [{ id: name, kind: "write-up", title: todo(`Add your first ${name} write-up`), context: name }],
);
const order = filters.map(({ id }) => id);
const allEntries = [...footprint, ...writeUpEntries].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));

const matching = (filter: Filter) => allEntries.filter(({ kind }) => filter === "all" || kind === filter);

/** Everything left behind in public: CVEs, projects and write-ups, with a filter. */
export function FootprintSection() {
  const [filter, setFilter] = useState<Filter>("all");
  const motionAllowed = useMotionAllowed();
  const entries = matching(filter);

  return (
    <ProfileSection
      id="footprint"
      title="Footprint"
      description="CVEs, projects and write-ups, with links to the public record."
    >
      <div role="group" aria-label="Filter footprint" className="flex flex-wrap gap-2">
        {filters.map(({ id, label }) => {
          // Entries that are still placeholders are not counted.
          const count = matching(id).filter(({ title }) => !isPlaceholder(title)).length;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => {
                setFilter(id);
                playCue("tick");
              }}
              className="flex min-h-11 items-center gap-2.5 border border-line px-4 font-display text-[0.9375rem] text-muted transition-colors hover:border-accent hover:text-ink aria-pressed:border-accent aria-pressed:bg-accent/10 aria-pressed:text-ink"
            >
              {label}
              {count > 0 && <span className="font-data text-sm text-accent">{count}</span>}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        Showing {filters.find(({ id }) => id === filter)?.label}, {entries.length}{" "}
        {entries.length === 1 ? "entry" : "entries"}
      </p>

      <ul className="mt-6 border-t border-line">
        <AnimatePresence initial={false} mode="popLayout">
          {entries.map((entry) => (
            <motion.li
              key={entry.id}
              layout={motionAllowed ? "position" : false}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: motionAllowed ? 0.22 : 0 }}
              className="grid gap-x-10 gap-y-2 border-b border-line py-6 md:grid-cols-[7rem_minmax(0,1fr)_9rem] lg:grid-cols-[10rem_minmax(0,1fr)_11rem]"
            >
              <p
                className={`font-data text-[0.9375rem] ${entry.kind === "cve" ? "text-signal" : "text-accent"}`}
              >
                {kindLabel[entry.kind]}
              </p>
              <div>
                <h3 className="font-display text-lg leading-snug">
                  {entry.href ? (
                    <a
                      href={entry.href}
                      target="_blank"
                      rel="noreferrer"
                      className="-my-2.5 inline-flex min-h-11 items-start gap-1.5 py-2.5 underline decoration-line underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent"
                    >
                      <EditableText value={entry.title} />
                      <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : (
                    <EditableText value={entry.title} />
                  )}
                </h3>
                {entry.detail && (
                  <p className="mt-2 max-w-[64ch] text-muted">
                    <EditableText value={entry.detail} />
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 text-sm text-muted md:block md:pt-0.5 md:text-right">
                {entry.date && (
                  <p>
                    <EditableText value={entry.date} />
                  </p>
                )}
                {entry.context && <p>{entry.context}</p>}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </ProfileSection>
  );
}
