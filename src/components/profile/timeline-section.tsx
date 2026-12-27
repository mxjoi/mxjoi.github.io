import { ArrowUpRight } from "lucide-react";
import { EditableText } from "@/components/ui/editable-text";
import { ProfileSection } from "@/components/ui/profile-section";
import { timeline } from "@/content/profile";
import { isPlaceholder } from "@/content/types";

export function TimelineSection() {
  return (
    <ProfileSection
      id="timeline"
      title="Profile timeline"
      description="Milestones in learning, development and research. Dashed fields still need details."
    >
      <ol>
        {timeline.map((item, index) => {
          const open = isPlaceholder(item.date);
          return (
            <li
              key={index}
              className="relative grid gap-x-10 gap-y-2 border-l border-line pb-10 pl-7 last:pb-0 md:ml-2 md:grid-cols-[9rem_minmax(0,1fr)_8rem] lg:grid-cols-[12rem_minmax(0,1fr)_10rem]"
            >
              <span
                aria-hidden
                className={`absolute top-1.5 -left-[6px] size-[11px] ${
                  open ? "border border-dashed border-signal bg-ground" : "bg-accent"
                }`}
              />
              <p className="font-data text-[0.9375rem]">
                <EditableText value={item.date} />
              </p>
              <div>
                <h3 className="font-display text-lg leading-snug">
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="-my-2.5 inline-flex min-h-11 items-start gap-1.5 py-2.5 underline decoration-line underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent"
                    >
                      <EditableText value={item.title} />
                      <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : (
                    <EditableText value={item.title} />
                  )}
                </h3>
                <p className="mt-2 max-w-[60ch] text-muted">
                  <EditableText value={item.detail} />
                </p>
              </div>
              <p className="text-sm text-muted md:pt-0.5 md:text-right">{item.type}</p>
            </li>
          );
        })}
      </ol>
    </ProfileSection>
  );
}
