import { Contact, Footprints, History, Radar, ScanFace, UserRound, type LucideIcon } from "lucide-react";

export type Section = { id: string; label: string; short: string; icon: LucideIcon };

/** Drives the header navigation, the mobile navigation and scroll tracking. */
export const sections: Section[] = [
  { id: "identity", label: "Identity", short: "Identity", icon: ScanFace },
  { id: "personal", label: "Personal", short: "Personal", icon: UserRound },
  { id: "capabilities", label: "Capabilities", short: "Skills", icon: Radar },
  { id: "footprint", label: "Footprint", short: "Footprint", icon: Footprints },
  { id: "timeline", label: "Timeline", short: "Timeline", icon: History },
  { id: "contact", label: "Contact", short: "Contact", icon: Contact },
];
