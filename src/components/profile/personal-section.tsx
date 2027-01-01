import { Lightbulb, Sparkles, UserRound, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { EditableText } from "@/components/ui/editable-text";
import { ProfileSection } from "@/components/ui/profile-section";
import { personal } from "@/content/profile";
import { isPlaceholder } from "@/content/types";

export function PersonalSection() {
  return (
    <ProfileSection
      id="personal"
      title="Personal information"
      description="Who I am and what holds my attention."
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Cell title="About me" icon={UserRound}>
          <p className="text-lg leading-relaxed">
            <EditableText value={personal.about} />
          </p>
        </Cell>
        <Cell title="Interests" icon={Sparkles}>
          <ul className="grid grid-cols-2 gap-2">
            {personal.interests.map((interest) => (
              <li key={interest} className="tile flex min-h-14 items-center px-4 py-2 leading-snug font-medium">
                {interest}
              </li>
            ))}
          </ul>
        </Cell>
        <Cell title="Technical philosophy" icon={Lightbulb} empty={isPlaceholder(personal.philosophy)}>
          <p>
            <EditableText value={personal.philosophy} />
          </p>
        </Cell>
      </div>
    </ProfileSection>
  );
}

type CellProps = {
  title: string;
  icon: LucideIcon;
  /** Shows a dashed outline until the text is written. */
  empty?: boolean;
  children: ReactNode;
};

function Cell({ title, icon: Icon, empty, children }: CellProps) {
  return (
    <article className={`p-5 ${empty ? "card-empty" : "card"}`}>
      <h3 className="mb-4 flex items-center gap-2.5 font-medium">
        <Icon aria-hidden className="size-5" strokeWidth={1.75} />
        {title}
      </h3>
      {children}
    </article>
  );
}
