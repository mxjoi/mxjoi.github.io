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

type Filter = FootprintKind | "write-up" | "all";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "cve", label: "CVEs" },
  { id: "project", label: "Projects" },
  { id: "write-up", label: "Write-ups" },
];
const kindLabel = { cve: "CVE", project: "Project" };

type Row = Omit<FootprintEntry, "id" | "kind">;

const countOf = (filter: Filter) => {
  // Entries that are still placeholders are not counted.
  const listed = footprint.filter(
    ({ kind, title }) => (filter === "all" || kind === filter) && !isPlaceholder(title),
  );
  const written = filter === "all" || filter === "write-up" ? writeUps.flatMap(({ entries }) => entries) : [];
  return listed.length + written.length;
};

/** Everything left behind in public: CVEs, projects and write-ups, with a filter. */
export function FootprintSection() {
  const [filter, setFilter] = useState<Filter>("all");
  const motionAllowed = useMotionAllowed();
  const entries = footprint.filter(({ kind }) => filter === "all" || kind === filter);
  const platforms = filter === "all" || filter === "write-up" ? writeUps : [];
  const item = {
    layout: motionAllowed ? ("position" as const) : false,
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: motionAllowed ? 0.22 : 0 },
    className:
      "grid gap-x-10 gap-y-3 border-b border-line py-6 md:grid-cols-[8.5rem_minmax(0,1fr)] lg:grid-cols-[10rem_minmax(0,1fr)]",
  };

  return (
    <ProfileSection
      id="footprint"
      title="Footprint"
      description="CVEs, projects and write-ups, with links to the public record."
    >
      <div role="group" aria-label="Filter footprint" className="flex flex-wrap gap-2">
        {filters.map(({ id, label }) => {
          const count = countOf(id);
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
        Showing {filters.find(({ id }) => id === filter)?.label}, {countOf(filter)}{" "}
        {countOf(filter) === 1 ? "entry" : "entries"}
      </p>

      <ul className="mt-6 border-t border-line">
        <AnimatePresence initial={false} mode="popLayout">
          {entries.map(({ id, kind, ...entry }) => (
            <motion.li key={id} {...item}>
              <p className={`font-data text-[0.9375rem] ${kind === "cve" ? "text-signal" : "text-accent"}`}>
                {kindLabel[kind]}
              </p>
              <EntryRow entry={entry} heading="h3" />
            </motion.li>
          ))}
          {platforms.map((platform) => (
            <motion.li key={platform.name} data-platform {...item}>
              <h3 className="title-glow flex items-center gap-3 font-data text-xl leading-snug font-bold text-accent md:col-span-2">
                <span aria-hidden className="size-2 rotate-45 bg-signal" />
                {platform.name}
              </h3>
              <p className="font-data text-[0.9375rem] text-accent">Write-up</p>
              {platform.entries.length > 0 ? (
                <ul className="divide-y divide-line">
                  {platform.entries.map((entry) => (
                    <li key={entry.href} className="py-5 first:pt-0 last:pb-0">
                      <EntryRow entry={entry} heading="h4" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  <EditableText value={todo(`Add your first ${platform.name} write-up`)} />
                </p>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </ProfileSection>
  );
}

/** Title, description and date of one CVE, project or write-up. */
function EntryRow({ entry, heading: Heading }: { entry: Row; heading: "h3" | "h4" }) {
  return (
    <div className="grid gap-x-10 gap-y-2 md:grid-cols-[minmax(0,1fr)_9rem] lg:grid-cols-[minmax(0,1fr)_11rem]">
      <div>
        <Heading className="font-display text-lg leading-snug">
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
        </Heading>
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
    </div>
  );
}
