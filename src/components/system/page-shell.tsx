import type { ReactNode } from "react";
import { BLANK } from "@/components/ui/editable-text";
import { ScreenEffects } from "./screen-effects";
import { SystemHeader } from "./system-header";

type Props = {
  /** On a page of its own, the id of the section it belongs to. Leave out on the profile page. */
  current?: string;
  children: ReactNode;
};

/** The header, footer and screen effects every page shares. The page supplies <main id="main">. */
export function PageShell({ current, children }: Props) {
  return (
    <ScreenEffects>
      <a
        href="#main"
        className="fixed top-2 left-2 z-40 -translate-y-20 bg-accent px-4 py-2 text-ground focus:translate-y-0"
      >
        Skip to content
      </a>
      <SystemHeader current={current} />
      {children}
      <footer className="border-t border-line/60 bg-ground/78 pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-12">
        <p className="shell py-6 text-sm text-muted">{BLANK}</p>
      </footer>
    </ScreenEffects>
  );
}
