"use client";

import { useId } from "react";

type Props = {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function Switch({ label, hint, checked, onChange }: Props) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-hint`}
      onClick={() => onChange(!checked)}
      className="group flex min-h-16 w-full items-center justify-between gap-6 px-5 py-3 text-left transition-colors hover:bg-ink/5 focus-visible:-outline-offset-2"
    >
      <span>
        <span id={`${id}-label`} className="block font-display text-[0.9375rem]">
          {label}
        </span>
        <span id={`${id}-hint`} className="block text-[0.8125rem] leading-snug text-muted">
          {hint}
        </span>
      </span>
      <span
        aria-hidden
        className="relative h-6 w-11 shrink-0 rounded-full bg-muted/45 transition-colors group-aria-checked:bg-accent"
      >
        <span className="absolute top-[3px] left-[3px] size-4.5 rounded-full bg-white shadow-tile transition-transform group-aria-checked:translate-x-5" />
      </span>
    </button>
  );
}
