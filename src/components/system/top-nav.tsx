"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { GroupMark } from "@/components/profile/group-mark";
import { countEntries, footprintGroups } from "@/content/footprint-groups";
import { sections } from "@/content/sections";
import { useActiveSection } from "@/lib/browser-state";
import { Clock } from "./clock";
import { NameMark } from "./name-mark";
import { SettingsDialog } from "./settings-dialog";
import { ThemeButton } from "./theme-button";

const ids = sections.map((section) => section.id);

/**
 * The bar along the top on desktop: one row on wide screens, two on narrower ones.
 * `group` is set on a Footprint page, where the sections lead back to the profile page.
 */
export function TopNav({ group }: { group?: string }) {
  const scrolledTo = useActiveSection(ids);
  const active = group ?? scrolledTo;
  const Anchor = group ? Link : "a";
  const base = group ? "/" : "";

  return (
    <motion.header
      layoutRoot
      className="fixed inset-x-0 top-0 z-30 hidden h-(--nav-height) grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[3.5rem_2.25rem] items-center gap-x-5 bg-ground px-5 lg:grid wide:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto] wide:grid-rows-1"
    >
      <Anchor href={`${base}#identity`} className="flex h-11 items-center gap-2.5">
        <NameMark />
      </Anchor>

      <nav aria-label="Profile sections">
        <ul className="flex gap-0.5">
          {sections.map(({ id, icon: Icon, label }) => (
            <li key={id}>
              <Anchor
                href={`${base}#${id}`}
                aria-current={active === id ? "true" : undefined}
                className="nav-item"
              >
                {active === id && <Marker />}
                <Icon aria-hidden className="size-4.5" strokeWidth={1.6} />
                {label}
              </Anchor>
            </li>
          ))}
        </ul>
      </nav>

      <nav
        aria-label="Footprint pages"
        className="col-span-2 row-start-2 -ml-2.5 overflow-x-auto wide:col-span-1 wide:col-start-3 wide:row-start-1 wide:ml-0 wide:border-l wide:border-ink/15 wide:pl-4"
      >
        <ul className="flex gap-0.5">
          {footprintGroups.map((item) => {
            const count = countEntries([item]);
            return (
              <li key={item.slug}>
                <Link
                  href={`/footprint/${item.slug}/`}
                  prefetch={false}
                  aria-current={active === item.slug ? "page" : undefined}
                  className="nav-item"
                >
                  {active === item.slug && <Marker />}
                  <GroupMark group={item} className="size-4.5 rounded-[0.3rem]" />
                  {item.title}
                  {count > 0 && (
                    <span className="text-xs text-muted tabular-nums">
                      {count}
                      <span className="sr-only"> {count === 1 ? "entry" : "entries"}</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="col-start-3 row-start-2 wide:col-start-4 wide:row-start-1">
        <Clock />
      </div>

      <div className="col-start-3 row-start-1 -mr-3 flex justify-self-end wide:col-start-5">
        <ThemeButton />
        <SettingsDialog />
      </div>
    </motion.header>
  );
}

/** The highlight behind the current item. It glides from one to the next. */
function Marker() {
  return (
    <motion.span
      layoutId="nav-marker"
      data-marker
      aria-hidden
      className="absolute inset-0 -z-1 rounded-lg bg-ink/9"
      transition={{ duration: 0.25 }}
    />
  );
}
