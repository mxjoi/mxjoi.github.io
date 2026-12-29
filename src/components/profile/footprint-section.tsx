"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProfileSection } from "@/components/ui/profile-section";
import { footprintGroups, type FootprintGroup } from "@/content/footprint-groups";
import { isPlaceholder } from "@/content/types";
import { useMotionAllowed } from "@/lib/settings";
import { playCue } from "@/lib/sound";
import { GroupMark } from "./group-mark";

type Filter = FootprintGroup["kind"] | "all";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "cve", label: "CVEs" },
  { id: "project", label: "Projects" },
  { id: "write-up", label: "Write-ups" },
];

const inFilter = (filter: Filter) =>
  footprintGroups.filter(({ kind }) => filter === "all" || kind === filter);

/** Entries that are still blank are not counted. */
const countOf = (filter: Filter) =>
  inFilter(filter).flatMap(({ entries }) => entries.filter(({ title }) => !isPlaceholder(title))).length;

/** Everything left behind in public: CVEs, projects and write-ups, with a filter. */
export function FootprintSection() {
  const [filter, setFilter] = useState<Filter>("all");
  const motionAllowed = useMotionAllowed();
  const item = {
    layout: motionAllowed ? ("position" as const) : false,
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: motionAllowed ? 0.22 : 0 },
    className: "border-b border-line",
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
          {inFilter(filter).map((group) => (
            <motion.li key={group.slug} data-group={group.kind} {...item}>
              <GroupLink group={group} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </ProfileSection>
  );
}

/** A title that opens the group's own page. */
function GroupLink({ group }: { group: FootprintGroup }) {
  return (
    <h3>
      <Link
        href={`/footprint/${group.slug}/`}
        prefetch={false}
        onClick={() => playCue("tick")}
        className="group flex min-h-16 items-center gap-3 py-4 font-data text-xl leading-snug font-semibold text-accent transition-colors hover:text-ink focus-visible:-outline-offset-2"
      >
        <GroupMark group={group} className="size-8" />
        <span className="tracking-tight">{group.title}</span>
        <ChevronRight
          aria-hidden
          className="ml-auto size-5 shrink-0 text-muted transition-[color,transform] group-hover:translate-x-1 group-hover:text-accent"
        />
      </Link>
    </h3>
  );
}
