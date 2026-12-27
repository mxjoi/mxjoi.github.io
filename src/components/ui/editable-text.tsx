import { isPlaceholder, type Editable } from "@/content/types";

export const BLANK = "-----------";

/** Renders finished text as is, and a plain line of dashes where text is still missing. */
export function EditableText({ value }: { value: Editable }) {
  if (!isPlaceholder(value)) return <>{value}</>;
  return <span className="font-data font-normal tracking-normal text-muted">{BLANK}</span>;
}
