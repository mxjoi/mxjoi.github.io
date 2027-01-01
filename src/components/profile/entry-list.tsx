import { ArrowUpRight } from "lucide-react";
import { EditableText } from "@/components/ui/editable-text";
import type { FootprintGroup, FootprintRow } from "@/content/footprint-groups";
import { isPlaceholder, todo } from "@/content/types";

/** The CVEs, projects or write-ups on one Footprint page. */
export function EntryList({ group: { title, entries } }: { group: FootprintGroup }) {
  if (entries.length === 0) {
    return (
      <p className="card-empty p-6">
        <EditableText value={todo(`Add your first ${title} entry`)} />
      </p>
    );
  }
  return (
    <ul className="grid gap-5">
      {entries.map((entry, index) => (
        <li
          key={entry.href ?? index}
          className={`p-5 sm:p-6 ${isPlaceholder(entry.title) ? "card-empty" : "card"}`}
        >
          <Entry entry={entry} />
        </li>
      ))}
    </ul>
  );
}

function Entry({ entry }: { entry: FootprintRow }) {
  return (
    <div className="grid gap-x-10 gap-y-2 md:grid-cols-[minmax(0,1fr)_9rem]">
      <div>
        <h2 className="font-display text-lg leading-snug font-semibold">
          {entry.href ? (
            <a
              href={entry.href}
              target="_blank"
              rel="noreferrer"
              className="group -my-2.5 inline-flex min-h-11 items-start gap-1.5 py-2.5 underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent"
            >
              <EditableText value={entry.title} />
              <ArrowUpRight
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-muted transition-colors group-hover:text-accent"
              />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            <EditableText value={entry.title} />
          )}
        </h2>
        {entry.detail && (
          <p className="mt-1.5 max-w-[68ch] text-muted">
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
