import { PencilLine } from "lucide-react";
import { isPlaceholder, type Editable } from "@/content/types";

/** Renders finished text as is, and unfinished text as a clearly marked field. */
export function EditableText({ value }: { value: Editable }) {
  if (!isPlaceholder(value)) return <>{value}</>;
  return (
    <span className="inline-flex items-start gap-2 border border-dashed border-signal/60 px-2 py-0.5 font-body text-[0.875rem] leading-normal font-normal tracking-normal text-signal">
      <PencilLine aria-hidden className="mt-1 size-3.5 shrink-0" />
      <span>
        <span className="sr-only">Placeholder: </span>
        {value.placeholder}
      </span>
    </span>
  );
}
