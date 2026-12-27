"use client";

import { motion } from "framer-motion";
import { sections } from "@/content/sections";
import { useActiveSection, useNow, useOnline } from "@/lib/browser-state";
import { SettingsDialog } from "./settings-dialog";

const ids = sections.map((section) => section.id);

export function SystemHeader() {
  const active = useActiveSection(ids);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-ground/95">
        <div className="shell flex h-14 items-center gap-6">
          <a href="#identity" className="flex h-11 items-center font-display text-sm whitespace-nowrap sm:text-[0.9375rem] lg:text-sm xl:text-[0.9375rem]">
            <span className="font-medium">MXJOI</span>
            <span className="whitespace-pre text-muted">{" // IDENTITY DATABASE"}</span>
          </a>

          <nav aria-label="Profile sections" className="mx-auto hidden h-full lg:block">
            <ul className="flex h-full">
              {sections.map((section) => (
                <li key={section.id} className="h-full">
                  <a
                    href={`#${section.id}`}
                    aria-current={active === section.id ? "true" : undefined}
                    className="relative flex h-full items-center px-2 text-sm text-muted transition-colors hover:text-ink focus-visible:-outline-offset-4 aria-[current]:text-accent xl:px-4"
                  >
                    {section.label}
                    {active === section.id && (
                      <motion.span
                        layoutId="nav-marker"
                        aria-hidden
                        className="absolute inset-x-2 -bottom-px h-0.5 bg-accent xl:inset-x-4"
                        transition={{ duration: 0.25 }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-5 lg:ml-0">
            <div className="hidden lg:block">
              <SystemReadout />
            </div>
            <div className="-mr-3">
              <SettingsDialog />
            </div>
          </div>
        </div>
        <div className="border-t border-line lg:hidden">
          <div className="shell py-1.5">
            <SystemReadout />
          </div>
        </div>
      </header>

      <nav
        aria-label="Profile sections"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ground pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={active === section.id ? "true" : undefined}
                className="relative flex h-15 flex-col items-center justify-center gap-1 text-xs text-muted transition-colors focus-visible:-outline-offset-2 aria-[current]:text-accent"
              >
                <section.icon aria-hidden className="size-5" strokeWidth={1.5} />
                {section.short}
                {active === section.id && (
                  <motion.span
                    layoutId="mobile-nav-marker"
                    aria-hidden
                    className="absolute inset-x-3 -top-px h-0.5 bg-accent"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" });
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function SystemReadout() {
  const now = useNow();
  const online = useOnline();

  return (
    <div className="flex items-center justify-between gap-5 font-data text-[0.8125rem] whitespace-nowrap tabular-nums">
      <span role="status" className="flex items-center gap-2">
        <span aria-hidden className={`size-2 ${online ? "bg-accent" : "border border-signal"}`} />
        {online ? "Online" : "Offline"}
      </span>
      <time
        dateTime={now ? now.toISOString().slice(0, 10) : undefined}
        className="text-muted"
      >
        {now ? dayFormat.format(now) : "-- ---"}
        <span className="lg:hidden xl:inline"> {now ? now.getFullYear() : "----"}</span>
      </time>
      <time aria-label="Local time">{now ? timeFormat.format(now) : "--:--:--"}</time>
    </div>
  );
}
