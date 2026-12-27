import type { LucideIcon } from "lucide-react";

/** Marks text the owner still has to write. It renders as a dashed amber field. */
export type Placeholder = { placeholder: string };
export type Editable = string | Placeholder;

export const todo = (placeholder: string): Placeholder => ({ placeholder });
export const isPlaceholder = (value: Editable): value is Placeholder =>
  typeof value !== "string";

/** A rectangle inside a picture, in percent of its width and height. */
export type FrameArea = { left: number; top: number; width: number; height: number };

/** Brightness levels for a portrait drawn in characters, and where the scan should frame it. */
export type Portrait = {
  levels: { columns: number; rows: number; data: string };
  eyes: FrameArea;
  mouth: FrameArea;
  face: FrameArea;
};

export type CapabilityId =
  | "research"
  | "web"
  | "pentest"
  | "rust"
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
  /** An empty list shows a reminder to fill it in. null leaves the space blank. */
  tools: string[] | null;
  /** Heading for the list, when it is not "Tools". */
  toolsLabel?: string;
  /** Other capabilities this one is used together with. */
  links: CapabilityId[];
};

export type FootprintKind = "cve" | "project";

export type FootprintEntry = {
  id: string;
  kind: FootprintKind;
  /** For a CVE, use its number and the product, for example "CVE-2026-0000 in Example App". */
  title: Editable;
  detail?: Editable;
  date?: Editable;
  /** A short note under the date: severity, language or platform. */
  context?: string;
  href?: string;
};

export type WriteUpPlatform = {
  /** The platform's own logo, from public/logos. */
  logo: string;
  name: string;
  /** Newest first. Leave empty to show an editable placeholder. */
  entries: { title: string; detail: string; date: string; href: string }[];
};

export type ContactLink = {
  label: string;
  value: Editable;
  href?: string;
};
