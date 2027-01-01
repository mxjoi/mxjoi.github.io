import type { ReactNode } from "react";
import { sectionOf, type SectionId } from "@/content/sections";
import { LiveText } from "./live-text";

type Props = { id: SectionId; title: string; description?: string; children: ReactNode };

/** Shared frame for every section below the identity record. */
export function ProfileSection({ id, title, description, children }: Props) {
  const { icon: Icon } = sectionOf(id);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-7 lg:py-9">
      <div className="shell">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-1.5">
          <h2
            id={`${id}-title`}
            className="flex items-center gap-2.5 font-display text-xl leading-tight font-semibold lg:text-[1.375rem]"
          >
            <Icon aria-hidden className="size-6 shrink-0 text-accent" strokeWidth={1.75} />
            <LiveText text={title} />
          </h2>
          {description && <p className="text-[0.9375rem] text-muted">{description}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
