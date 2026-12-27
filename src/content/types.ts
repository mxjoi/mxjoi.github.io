import type { LucideIcon } from "lucide-react";

/** Marks text the owner still has to write. It renders as a dashed amber field. */
export type Placeholder = { placeholder: string };
export type Editable = string | Placeholder;

export const todo = (placeholder: string): Placeholder => ({ placeholder });
export const isPlaceholder = (value: Editable): value is Placeholder =>
  typeof value !== "string";

export type CapabilityId =
  | "research"
  | "web"
  | "pentest"
  | "linux"
  | "rust"
  | "python"
  | "javascript"
  | "ai"
  | "automation"
  | "network";

export type Capability = {
  id: CapabilityId;
  name: string;
  kind: "Practice" | "Platform" | "Language";
  icon: LucideIcon;
  summary: string;
  /** Tools actually used. Leave empty to show an editable placeholder. */
  tools: string[];
  /** Other capabilities this one is used together with. */
  links: CapabilityId[];
};

export type Milestone = {
  date: Editable;
  type: "Learning" | "Development" | "Research";
  title: Editable;
  detail: Editable;
  href?: string;
};

export type ContactLink = {
  label: string;
  value: Editable;
  href?: string;
};
