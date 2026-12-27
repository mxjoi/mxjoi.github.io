import type { ReactNode } from "react";

type Props = { id: string; title: string; description: string; children: ReactNode };

/** Shared frame for every section below the identity record. */
export function ProfileSection({ id, title, description, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-16 lg:py-24">
      <div className="shell">
        <header className="mb-8 grid gap-x-12 gap-y-2 lg:mb-12 lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-end">
          <h2
            id={`${id}-title`}
            className="font-display text-3xl leading-tight font-light tracking-tight lg:text-[2.75rem]"
          >
            {title}
          </h2>
          <p className="max-w-[56ch] text-muted">{description}</p>
        </header>
        {children}
      </div>
    </section>
  );
}
