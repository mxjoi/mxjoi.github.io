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

/**
 * The bar along the top on desktop. `group` is set on a Footprint page, where the sections
 * lead back to the profile page.
 */
export function TopNav({ group }: { group?: string }) {
  const scrolledTo = useActiveSection(ids);
  const active = group ? "footprint" : scrolledTo;
  const Anchor = group ? Link : "a";
  const base = group ? "/" : "";

  return (
    <motion.header
      layoutRoot
      className="fixed inset-x-0 top-0 z-30 hidden h-(--nav-height) items-center gap-5 bg-ground px-5 lg:flex"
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

      <div className="ml-auto">
        <Clock />
      </div>

      <div className="-mr-3 flex">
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
