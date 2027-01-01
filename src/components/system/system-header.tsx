"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { sections } from "@/content/sections";
import { useActiveSection } from "@/lib/browser-state";
import { Clock } from "./clock";
import { NameMark } from "./name-mark";
import { SettingsDialog } from "./settings-dialog";
import { ThemeButton } from "./theme-button";

const ids = sections.map((section) => section.id);

/** The bars above and below the page on phones and tablets, where there is no room for the sidebar. */
export function SystemHeader({ group }: { group?: string }) {
  const scrolledTo = useActiveSection(ids);
  const active = group ? "footprint" : scrolledTo;
  const Anchor = group ? Link : "a";
  const base = group ? "/" : "";

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-ground lg:hidden">
        <div className="shell flex h-14 items-center justify-between">
          <Anchor href={`${base}#identity`} className="flex h-11 items-center gap-2.5">
            <NameMark />
          </Anchor>
          <div className="-mr-3 flex">
            <ThemeButton />
            <SettingsDialog />
          </div>
        </div>
        <div className="shell pb-2">
          <Clock />
        </div>
      </header>

      <motion.nav
        layoutRoot
        aria-label="Profile sections"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ground pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {sections.map((section) => (
            <li key={section.id}>
              <Anchor
                href={`${base}#${section.id}`}
                aria-current={active === section.id ? "true" : undefined}
                className="relative isolate flex h-15 flex-col items-center justify-center gap-1 text-xs text-muted transition-colors focus-visible:-outline-offset-2 aria-[current]:font-medium aria-[current]:text-ink"
              >
                <section.icon aria-hidden className="size-5" strokeWidth={1.6} />
                {section.short}
                {active === section.id && (
                  <motion.span
                    layoutId="mobile-nav-marker"
                    data-marker
                    aria-hidden
                    className="absolute inset-1 -z-1 rounded-xl bg-ink/9"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </Anchor>
            </li>
          ))}
        </ul>
      </motion.nav>
    </>
  );
}
