import type { ReactNode } from "react";
import { Corners } from "@/components/ui/corners";
import { EditableText } from "@/components/ui/editable-text";
import { ProfileSection } from "@/components/ui/profile-section";
import { personal } from "@/content/profile";

export function PersonalSection() {
  return (
    <ProfileSection
      id="personal"
      title="Personal information"
      description="Who I am, what holds my attention and where I want this work to lead."
    >
      <div className="relative text-accent">
        <Corners />
        <div className="sheet text-ink lg:grid-cols-12">
          <Cell title="About me" className="lg:col-span-7 lg:row-span-2">
            <p className="max-w-[46ch] text-lg leading-relaxed lg:text-[1.4rem] lg:leading-[1.6]">
              <EditableText value={personal.about} />
            </p>
          </Cell>
          <Cell title="Professional interests" className="lg:col-span-5 lg:row-span-2">
            <ul className="-my-2 divide-y divide-line">
              {personal.interests.map((interest) => (
                <li key={interest} className="py-2.5">
                  {interest}
                </li>
              ))}
            </ul>
          </Cell>
          <Cell title="Technical philosophy" className="lg:col-span-7">
            <p className="max-w-[56ch]">
              <EditableText value={personal.philosophy} />
            </p>
          </Cell>
          <Cell title="Career objective" className="lg:col-span-5">
            <p className="max-w-[56ch]">
              <EditableText value={personal.objective} />
            </p>
          </Cell>
        </div>
      </div>
    </ProfileSection>
  );
}

function Cell({ title, className, children }: { title: string; className: string; children: ReactNode }) {
  return (
    <article className={`p-5 sm:p-8 ${className}`}>
      <h3 className="title-glow mb-4 font-data text-[0.9375rem] font-bold tracking-[0.2em] text-accent uppercase">
        {title}
      </h3>
      {children}
    </article>
  );
}
