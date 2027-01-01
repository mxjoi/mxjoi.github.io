import type { ReactNode } from "react";
import { BLANK } from "@/components/ui/editable-text";
import { ScreenEffects } from "./screen-effects";
import { SystemHeader } from "./system-header";
import { TopNav } from "./top-nav";

type Props = {
  /** On a Footprint page, the slug of its group. Leave out on the profile page. */
  group?: string;
  children: ReactNode;
};

/** The navigation, footer and screen effects every page shares. The page supplies <main id="main">. */
export function PageShell({ group, children }: Props) {
  return (
    <ScreenEffects>
      <a
        href="#main"
        className="button-primary fixed top-2 left-2 z-40 -translate-y-20 px-4 py-2 focus:translate-y-0"
      >
        Skip to content
      </a>
      <TopNav group={group} />
      <div className="flex min-h-svh flex-col bg-surface lg:pt-(--nav-height)">
        <SystemHeader group={group} />
        <div className="grow lg:px-2">{children}</div>
        <footer className={`pb-[calc(3.75rem+env(safe-area-inset-bottom))] ${group ? "lg:pb-2" : "lg:pb-12"}`}>
          <p className="shell py-6 text-sm text-muted">{BLANK}</p>
        </footer>
      </div>
      {/* Only the profile page has a bar along the bottom. */}
      <div
        aria-hidden
        className={`page-frame pointer-events-none fixed inset-x-2 top-(--nav-height) z-20 hidden lg:block ${group ? "bottom-2" : "bottom-12"}`}
      />
    </ScreenEffects>
  );
}
