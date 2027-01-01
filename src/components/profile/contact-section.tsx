"use client";

import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { EditableText } from "@/components/ui/editable-text";
import { ProfileSection } from "@/components/ui/profile-section";
import { contact } from "@/content/profile";
import { todo, type ContactLink } from "@/content/types";
import { playCue } from "@/lib/sound";

const PAGE_URL = "https://mxjoi.github.io";

const rows: ContactLink[] = [
  contact.links[0],
  contact.email
    ? { label: "Email", value: contact.email, href: `mailto:${contact.email}` }
    : { label: "Email", value: todo("Add your email address") },
  ...contact.links.slice(1),
];

export function ContactSection() {
  return (
    <ProfileSection
      id="contact"
      title="Contact"
      description="For research, collaboration or a question about my work."
    >
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <ul className="card divide-y divide-line px-2 py-2 sm:px-3">
          {rows.map((row) => (
            <li key={row.label} className="py-1">
              {row.href ? (
                <a
                  href={row.href}
                  {...(row.href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                  className="group grid min-h-14 grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl px-3 py-2 text-[0.9375rem] transition-colors hover:bg-ink/5 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:gap-4 sm:text-base"
                >
                  <span className="text-muted">{row.label}</span>
                  <span className="min-w-0 text-sm font-medium break-words sm:text-base">
                    <EditableText value={row.value} />
                  </span>
                  <ArrowUpRight aria-hidden className="size-5 text-muted transition-colors group-hover:text-accent" />
                  {row.href.startsWith("http") && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              ) : (
                <div className="grid min-h-14 grid-cols-[4.25rem_minmax(0,1fr)] items-center gap-2.5 px-3 py-2 text-[0.9375rem] sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4 sm:text-base">
                  <span className="text-muted">{row.label}</span>
                  <span>
                    <EditableText value={row.value} />
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
        <ContactActions />
      </div>
    </ProfileSection>
  );
}

function ContactActions() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 4000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PAGE_URL);
      setCopyState("copied");
      playCue("confirm");
    } catch {
      setCopyState("failed");
    }
  };

  const action = contact.email
    ? { label: "Send an email", href: `mailto:${contact.email}` }
    : contact.action;
  const external = action.href.startsWith("http");
  const ActionIcon = external ? ArrowUpRight : Mail;

  return (
    <div className="card flex flex-col gap-2.5 p-5">
      <a
        href={action.href}
        {...(external && { target: "_blank", rel: "noreferrer" })}
        className="button-primary flex min-h-12 items-center justify-center gap-2.5 px-5 font-medium"
      >
        {action.label}
        {external && <span className="sr-only">(opens in a new tab)</span>}
        <ActionIcon aria-hidden className="size-5" />
      </a>
      <button
        type="button"
        onClick={copy}
        className="tile flex min-h-12 items-center justify-center gap-2.5 rounded-full px-5 font-medium"
      >
        {copyState === "copied" ? "Profile link copied" : "Copy profile link"}
        {copyState === "copied" ? (
          <Check aria-hidden className="size-5 text-accent" />
        ) : (
          <Copy aria-hidden className="size-5" />
        )}
      </button>
      <p role="status" className="text-sm text-muted empty:hidden">
        {copyState === "copied" && <span className="sr-only">Profile link copied</span>}
        {copyState === "failed" && `Your browser blocked copying. The link is ${PAGE_URL}`}
      </p>
    </div>
  );
}
