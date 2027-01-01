import { Contact, Footprints, Radar, ScanFace, UserRound, type LucideIcon } from "lucide-react";

export type SectionId = "identity" | "personal" | "capabilities" | "footprint" | "contact";
export type Section = { id: SectionId; label: string; short: string; icon: LucideIcon };

/** Drives the top bar, the mobile navigation, the section titles and scroll tracking. In page order. */
export const sections: Section[] = [
  { id: "identity", label: "Identity", short: "Identity", icon: ScanFace },
  { id: "personal", label: "Personal", short: "Personal", icon: UserRound },
  { id: "capabilities", label: "Capabilities", short: "Skills", icon: Radar },
  { id: "footprint", label: "Footprint", short: "Footprint", icon: Footprints },
  { id: "contact", label: "Contact", short: "Contact", icon: Contact },
];

export const sectionOf = (id: SectionId) => sections.find((section) => section.id === id) as Section;
