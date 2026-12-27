import { ArrowUpRight } from "lucide-react";
import { Corners } from "@/components/ui/corners";
import { EditableText } from "@/components/ui/editable-text";
import { ProfileSection } from "@/components/ui/profile-section";
import { writeUps } from "@/content/profile";
import { todo } from "@/content/types";

/** Published write-ups, grouped by the platform the challenge came from. */
export function WriteUpSection() {
  return (
    <ProfileSection
      id="write-up"
      title="Write-up"
      description="Challenges and lab machines I have solved and documented, by platform."
    >
      <div className="relative text-accent">
        <Corners />
        <ul className="grid gap-px border border-line bg-line text-ink md:grid-cols-2">
          {writeUps.map((platform) => (
            <li key={platform.name} data-platform className="flex flex-col bg-panel p-5 sm:p-7">
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6">
                <h3 className="title-glow font-data text-lg leading-snug font-bold tracking-[0.06em] text-accent">
                  {platform.name}
                </h3>
                {platform.profile && (
                  <a
                    href={platform.profile}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
                  >
                    Profile
                    <span className="sr-only"> on {platform.name} (opens in a new tab)</span>
                    <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>

              {platform.entries.length > 0 ? (
                <ul className="mt-3">
                  {platform.entries.map((entry) => (
                    <li key={entry.href} className="border-t border-line py-4 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-x-6">
                        <h4 className="font-display leading-snug">
                          <a
                            href={entry.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 underline decoration-line underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent"
                          >
                            {entry.title}
                            <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        </h4>
                        <p className="text-sm text-muted">{entry.date}</p>
                      </div>
                      <p className="mt-1 max-w-[60ch] text-[0.9375rem] text-muted">{entry.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 border-t border-line pt-5">
                  <EditableText value={todo(`Add your first ${platform.name} write-up`)} />
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </ProfileSection>
  );
}
