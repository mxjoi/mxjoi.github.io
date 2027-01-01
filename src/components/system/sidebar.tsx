"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { ReactNode } from "react";
import { GroupMark } from "@/components/profile/group-mark";
import { countEntries, footprintGroups } from "@/content/footprint-groups";
import { sectionOf, sections, type SectionId } from "@/content/sections";
import { useActiveSection } from "@/lib/browser-state";
import { Clock } from "./clock";
import { NameMark } from "./name-mark";
import { SettingsDialog } from "./settings-dialog";
import { ThemeButton } from "./theme-button";

const ids = sections.map((section) => section.id);

/** Desktop navigation. `group` is set on a Footprint page, where the sections lead back to the profile page. */
export function Sidebar({ group }: { group?: string }) {
  const scrolledTo = useActiveSection(ids);
  const active = group ?? scrolledTo;
  const Anchor = group ? Link : "a";
  const hrefOf = (id: SectionId) => `${group ? "/" : ""}#${id}`;

  const section = (id: SectionId) => {
    const { icon: Icon, label } = sectionOf(id);
    return (
      <li>
        <Anchor href={hrefOf(id)} aria-current={active === id ? "true" : undefined} className="side-item">
          {active === id && <Marker />}
          <Icon aria-hidden className="size-5" strokeWidth={1.6} />
          {label}
        </Anchor>
      </li>
    );
  };

  return (
    <motion.aside
      layoutRoot
      className="fixed inset-y-0 left-0 z-30 hidden w-68 flex-col bg-ground px-2.5 lg:flex"
    >
      <div className="flex h-18 shrink-0 items-center justify-between pl-2.5">
        <Anchor href={hrefOf("identity")} className="flex h-11 items-center gap-2.5">
          <NameMark />
        </Anchor>
        <ThemeButton />
      </div>

      <nav aria-label="Profile sections" className="flex min-h-0 grow flex-col overflow-y-auto pb-2">
        <ul>{section("identity")}</ul>
        <Group title="Profile">
          {section("personal")}
          {section("capabilities")}
        </Group>
        <Group title="Public record">
          {section("footprint")}
          {footprintGroups.map((item) => {
            const count = countEntries([item]);
            return (
              <li key={item.slug}>
                <Link
                  href={`/footprint/${item.slug}/`}
                  prefetch={false}
                  aria-current={active === item.slug ? "page" : undefined}
                  className="side-item"
                >
                  {active === item.slug && <Marker />}
                  <GroupMark group={item} className="size-5 rounded-[0.3rem]" />
                  {item.title}
                  {count > 0 && (
                    <span className="ml-auto text-xs text-muted tabular-nums">
                      {count}
                      <span className="sr-only"> {count === 1 ? "entry" : "entries"}</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </Group>
        <ul className="mt-auto pt-5">
          {section("contact")}
          <li>
            <SettingsDialog labelled />
          </li>
        </ul>
      </nav>

      <div className="flex h-12 shrink-0 flex-col justify-center px-2.5">
        <Clock />
      </div>
    </motion.aside>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <h2 className="mb-1 px-2.5 text-xs font-medium tracking-[0.08em] text-signal uppercase">{title}</h2>
      <ul>{children}</ul>
    </div>
  );
}

/** The highlight behind the current item. It glides from one to the next. */
function Marker() {
  return (
    <motion.span
      layoutId="side-marker"
      data-marker
      aria-hidden
      className="absolute inset-0 -z-1 rounded-lg bg-ink/9"
      transition={{ duration: 0.25 }}
    />
  );
}
