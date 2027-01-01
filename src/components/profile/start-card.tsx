import { ArrowUpRight, Footprints } from "lucide-react";
import { countEntries, footprintGroups } from "@/content/footprint-groups";
import { GroupMark } from "./group-mark";

const groups = footprintGroups.filter((group) => group.kind === "write-up" && countEntries([group]) > 0);
const count = countEntries(groups);

/** How many write-ups there are, with the first one to read. Hidden until one is published. */
export function StartCard() {
  const group = groups[0];
  const first = group?.entries[0];
  if (!first || typeof first.title !== "string") return null;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2.5 font-medium">
          <Footprints aria-hidden className="size-5" strokeWidth={1.75} />
          Write-ups
        </h2>
        <a
          href="#footprint"
          aria-label="Go to Footprint"
          className="-my-2 -mr-3 grid size-11 place-items-center rounded-lg text-muted transition-colors hover:text-ink"
        >
          <ArrowUpRight aria-hidden className="size-5" />
        </a>
      </div>
      <p className="mt-2 flex items-baseline gap-2.5">
        <span className="text-3xl font-bold tabular-nums">{count}</span>
        <span className="text-sm text-muted">
          on {groups.length} {groups.length === 1 ? "platform" : "platforms"}
        </span>
      </p>
      <a
        href={first.href}
        target="_blank"
        rel="noreferrer"
        className="group mt-4 -mb-2 flex min-h-16 items-center gap-3.5 border-t border-line pt-3 pb-1"
      >
        <GroupMark group={group} className="size-9 rounded-lg" />
        <span>
          <span className="block text-sm leading-snug text-muted">Start here</span>
          <span className="block leading-snug font-medium underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-accent">
            {first.title} on {group.title}
          </span>
        </span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </div>
  );
}
