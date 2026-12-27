import { ArrowUpRight } from "lucide-react";
import { EditableText } from "@/components/ui/editable-text";
import type { FootprintGroup, FootprintRow } from "@/content/footprint-groups";
import { todo } from "@/content/types";

/** The CVEs, projects or write-ups on one Footprint page. */
export function EntryList({ group: { title, entries } }: { group: FootprintGroup }) {
  if (entries.length === 0) {
    return (
      <p className="border-y border-line py-7">
        <EditableText value={todo(`Add your first ${title} entry`)} />
      </p>
    );
  }
  return (
    <ul className="divide-y divide-line border-y border-line">
      {entries.map((entry, index) => (
        <li key={entry.href ?? index} className="py-7">
          <Entry entry={entry} />
        </li>
      ))}
    </ul>
  );
}

function Entry({ entry }: { entry: FootprintRow }) {
  return (
    <div className="grid gap-x-10 gap-y-2 md:grid-cols-[minmax(0,1fr)_9rem] lg:grid-cols-[minmax(0,1fr)_11rem]">
      <div>
        <h2 className="font-display text-xl leading-snug">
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
        </h2>
        {entry.detail && (
          <p className="mt-2 max-w-[64ch] text-muted">
            <EditableText value={entry.detail} />
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 text-sm text-muted md:block md:pt-1 md:text-right">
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
