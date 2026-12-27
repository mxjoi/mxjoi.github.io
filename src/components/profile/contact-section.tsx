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
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-16">
        <ul className="border-t border-line">
          {rows.map((row) => (
            <li key={row.label} className="border-b border-line">
              {row.href ? (
                <a
                  href={row.href}
                  {...(row.href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                  className="group grid min-h-16 grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-2.5 py-3 text-[0.9375rem] transition-colors hover:bg-line/30 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:gap-4 sm:px-4 sm:text-base"
                >
                  <span className="text-muted">{row.label}</span>
                  <span className="font-data text-[0.8125rem] break-words transition-colors sm:text-[0.9375rem] group-hover:text-accent">
                    <EditableText value={row.value} />
                  </span>
                  <ArrowUpRight aria-hidden className="size-5 text-muted group-hover:text-accent" />
                  {row.href.startsWith("http") && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              ) : (
                <div className="grid min-h-16 grid-cols-[4.75rem_minmax(0,1fr)] items-center gap-2.5 py-3 text-[0.9375rem] sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4 sm:px-4 sm:text-base">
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
    <div className="flex flex-col gap-3 self-start">
      <a
        href={action.href}
        {...(external && { target: "_blank", rel: "noreferrer" })}
        className="button-primary flex min-h-14 items-center justify-between gap-4 px-5 font-display font-medium"
      >
        {action.label}
        {external && <span className="sr-only">(opens in a new tab)</span>}
        <ActionIcon aria-hidden className="size-5" />
      </a>
      <button
        type="button"
        onClick={copy}
        className="flex min-h-14 items-center justify-between gap-4 border border-line px-5 font-display transition-colors hover:border-accent hover:text-accent"
      >
        {copyState === "copied" ? "Profile link copied" : "Copy profile link"}
        {copyState === "copied" ? (
          <Check aria-hidden className="size-5 text-accent" />
        ) : (
          <Copy aria-hidden className="size-5" />
        )}
      </button>
      <p role="status" className="min-h-6 text-sm text-muted">
        {copyState === "copied" && <span className="sr-only">Profile link copied</span>}
        {copyState === "failed" && `Your browser blocked copying. The link is ${PAGE_URL}`}
      </p>
    </div>
  );
}
