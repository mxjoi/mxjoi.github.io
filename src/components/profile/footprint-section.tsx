"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProfileSection } from "@/components/ui/profile-section";
import { countEntries, footprintGroups, type FootprintGroup } from "@/content/footprint-groups";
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

const countOf = (filter: Filter) => countEntries(inFilter(filter));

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
    className: "flex",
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
              className="tile flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.9375rem] font-medium aria-pressed:border-(--button) aria-pressed:bg-(--button) aria-pressed:text-(--button-text)"
            >
              {label}
              {count > 0 && <span className="text-sm tabular-nums opacity-65">{count}</span>}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        Showing {filters.find(({ id }) => id === filter)?.label}, {countOf(filter)}{" "}
        {countOf(filter) === 1 ? "entry" : "entries"}
      </p>

      <ul className="card mt-5 grid gap-2 p-3 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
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
  const count = countEntries([group]);
  const plural = group.kind === "cve" ? "CVEs" : `${group.label.toLowerCase()}s`;
  return (
    <h3 className="flex grow">
      <Link
        href={`/footprint/${group.slug}/`}
        prefetch={false}
        onClick={() => playCue("tick")}
        className={`tile group flex min-h-18 grow items-center gap-3.5 px-4 py-3 ${count === 0 ? "tile-empty" : ""}`}
      >
        <GroupMark group={group} className={group.logo ? "size-9 rounded-lg" : "mx-1.5 size-6 text-muted"} />
        <span>
          <span className="block leading-snug font-medium">{group.title}</span>
          <span className="block text-sm leading-snug font-normal text-muted">
            {count === 0 ? `No ${plural} yet` : `${count} ${count === 1 ? group.label.toLowerCase() : plural}`}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className="ml-auto size-5 shrink-0 text-muted transition-[color,transform] group-hover:translate-x-1 group-hover:text-accent"
        />
      </Link>
    </h3>
  );
}
