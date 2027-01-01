import { Bug, FolderGit2, type LucideIcon } from "lucide-react";
import { footprint, writeUps } from "./profile";
import { isPlaceholder, type FootprintEntry, type FootprintKind } from "./types";

export type FootprintRow = Omit<FootprintEntry, "id" | "kind">;

export type FootprintGroup = {
  title: string;
  /** The last part of the page address: /footprint/<slug>/ */
  slug: string;
  kind: FootprintKind | "write-up";
  /** What one entry is called. */
  label: string;
  icon?: LucideIcon;
  logo?: string;
  entries: FootprintRow[];
};

const entriesOf = (wanted: FootprintKind) => footprint.filter(({ kind }) => kind === wanted);
const slugOf = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Everything in the Footprint, in page order. Each group gets its own page. */
export const footprintGroups: FootprintGroup[] = [
  { title: "CVEs", slug: "cves", kind: "cve", label: "CVE", icon: Bug, entries: entriesOf("cve") },
  {
    title: "Projects",
    slug: "projects",
    kind: "project",
    label: "Project",
    icon: FolderGit2,
    entries: entriesOf("project"),
  },
  ...writeUps.map(({ name, logo, entries }) => ({
    title: name,
    slug: slugOf(name),
    kind: "write-up" as const,
    label: "Write-up",
    logo,
    entries,
  })),
];

/** How many entries are finished. Entries that are still blank are not counted. */
export const countEntries = (groups: FootprintGroup[]) =>
  groups.flatMap(({ entries }) => entries.filter(({ title }) => !isPlaceholder(title))).length;
