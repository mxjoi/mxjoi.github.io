import type { ReactNode } from "react";
import { LiveText } from "./live-text";

type Props = { id: string; title: string; description?: string; children: ReactNode };

/** Shared frame for every section below the identity record. */
export function ProfileSection({ id, title, description, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line/60 bg-ground/78 py-16 lg:py-24">
      <div className="shell">
        <header className="mb-8 grid gap-x-12 gap-y-2 lg:mb-12 lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-end">
          <h2
            id={`${id}-title`}
            className="flex items-start gap-4 font-data text-[1.75rem] leading-tight font-semibold tracking-tight text-accent sm:text-3xl lg:text-4xl"
          >
            <span aria-hidden className="mt-[0.5em] size-2.5 shrink-0 rotate-45 bg-signal" />
            <LiveText text={title} />
          </h2>
          {description && <p className="max-w-[56ch] text-muted">{description}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
