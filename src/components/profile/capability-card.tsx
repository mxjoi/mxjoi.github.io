"use client";

import { animate, motion, motionValue, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Corners } from "@/components/ui/corners";
import { EditableText } from "@/components/ui/editable-text";
import { capabilities } from "@/content/profile";
import { todo, type Capability, type CapabilityId } from "@/content/types";
import { useMotionAllowed, useSettings } from "@/lib/settings";
import { playCue } from "@/lib/sound";
import { Hologram } from "./hologram";
import { Typed } from "./typed";

const READ_SECONDS = 1.5;
const TITLE_ID = "capability-card-title";

type Props = {
  item: Capability;
  onSelect: (id: CapabilityId) => void;
  onClosed: () => void;
};

/** A skill's record. It opens over the page like the identity card and collapses when closed. */
export function CapabilityCard({ item, onSelect, onClosed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const motionAllowed = useMotionAllowed();
  const { crt } = useSettings();

  useEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    element.showModal();
    // Some browsers would focus the scrolling area instead.
    element.querySelector<HTMLButtonElement>("[data-close]")?.focus({ preventScroll: true });
  }, []);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    playCue("tick");
    if (motionAllowed && frame.current) {
      await animate(
        frame.current,
        {
          clipPath: ["inset(0% 0% 0% 0%)", "inset(9% 0% 24% 0%)", "inset(38% 0% 44% 0%)", "inset(50% 0% 50% 0%)"],
          x: [0, -10, 7, 0],
        },
        { duration: 0.3, ease: "linear" },
      );
    }
    // Closing the dialog returns focus to the tile that opened it.
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={TITLE_ID}
      data-skill-card
      onCancel={(event) => {
        event.preventDefault();
        void close();
      }}
      onClose={onClosed}
      onClick={(event) => {
        if (event.target === event.currentTarget) void close();
      }}
      className="skill-dialog m-auto w-[min(52rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent text-ink"
    >
      <div ref={frame}>
        <div key={item.id} className="glitch-in relative border border-line/70 bg-ground text-accent">
          <Corners />
          <div aria-hidden className="residue pointer-events-none absolute inset-0" />
          <CardFace item={item} onSelect={onSelect} onClose={() => void close()} />
          {crt && <div aria-hidden className="plate-lines pointer-events-none absolute inset-0" />}
          {motionAllowed && <div aria-hidden className="glitch-bands absolute inset-0" />}
        </div>
      </div>
    </dialog>
  );
}

function CardFace({ item, onSelect, onClose }: Omit<Props, "onClosed"> & { onClose: () => void }) {
  const [progress] = useState(() => motionValue(0));
  const motionAllowed = useMotionAllowed();
  const title = useRef<HTMLHeadingElement>(null);
  const reveal = useTransform(progress, [0.3, 0.85], ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"]);
  const beam = useTransform(progress, [0.05, 0.85], ["0%", "100%"]);
  const beamOpacity = useTransform(progress, [0, 0.05, 0.8, 0.9], [0, 1, 1, 0]);

  const index = capabilities.indexOf(item);
  const step = (by: number) => capabilities[(index + by + capabilities.length) % capabilities.length];
  const linked = capabilities.filter((other) => item.links.includes(other.id));
  const facts = [
    { label: "Type", value: item.kind },
    { label: "Tools", value: item.tools.length > 0 ? `${item.tools.length} listed` : "Not listed yet" },
    { label: "Used with", value: `${linked.length} ${linked.length === 1 ? "area" : "areas"}` },
  ];

  useEffect(() => {
    const reading = animate(progress, 1, { duration: motionAllowed ? READ_SECONDS : 0, ease: "linear" });
    return () => reading.stop();
  }, [motionAllowed, progress]);

  useEffect(() => {
    // Moving to another skill replaces the button that was pressed, so focus goes to the new title.
    if (!document.activeElement?.closest("[data-skill-card]")) title.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain p-4 sm:p-6">
      <div className="flex items-center justify-between border-b border-signal/50">
        <p className="font-data text-xs font-medium tracking-[0.28em] text-signal uppercase">Capability file</p>
        <button
          type="button"
          data-close
          aria-label="Close capability card"
          onClick={onClose}
          className="-mr-3 grid size-11 place-items-center text-signal transition-colors hover:text-ink focus-visible:-outline-offset-4"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <div className="mt-3 flex items-baseline gap-x-4 font-data">
        <span aria-hidden className="text-xl text-signal sm:text-2xl">
          {String(index + 1).padStart(3, "0")}
        </span>
        <h3
          ref={title}
          id={TITLE_ID}
          tabIndex={-1}
          className="title-signal text-[clamp(1.375rem,4.5vw,2.125rem)] leading-tight font-medium text-ink outline-none"
        >
          <Typed text={item.name} from={0.05} to={0.4} progress={progress} />
        </h3>
      </div>

      <div className="mt-5 grid gap-x-7 gap-y-6 sm:grid-cols-[12.5rem_minmax(0,1fr)] md:grid-cols-[12.5rem_8rem_minmax(0,1fr)]">
        <div className="relative flex items-center overflow-hidden bg-panel/70 pt-2">
          <div className="w-full pt-5 max-sm:[zoom:0.7]">
            <Hologram icon={item.icon} projection={item.id} />
          </div>
          <motion.span
            aria-hidden
            style={{ top: beam, opacity: beamOpacity }}
            className="absolute inset-x-0 h-px bg-signal shadow-[0_0_0.75rem_0.15rem_var(--signal)]"
          />
          <Corners weight="border-2" />
        </div>

        <dl className="grid grid-cols-3 gap-x-4 self-start text-ink sm:grid-cols-1">
          {facts.map((fact, position) => (
            <div key={fact.label} className="border-b border-line py-2">
              <dt className="text-[0.8125rem] text-muted">{fact.label}</dt>
              <dd className="mt-0.5 font-data text-sm font-medium">
                <Typed
                  text={fact.value}
                  from={0.25 + position * 0.1}
                  to={0.4 + position * 0.1}
                  progress={progress}
                />
              </dd>
            </div>
          ))}
        </dl>

        <motion.div style={{ clipPath: reveal }} className="space-y-5 text-ink sm:col-span-2 md:col-span-1">
          <p className="leading-relaxed">{item.summary}</p>
          <div>
            <h4 className="mb-2 text-sm text-muted">Tools</h4>
            {item.tools.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {item.tools.map((tool) => (
                  <li key={tool} className="border border-line bg-panel px-2.5 py-1 font-data text-[0.8125rem]">
                    {tool}
                  </li>
                ))}
              </ul>
            ) : (
              <EditableText value={todo("Add the tools you use here")} />
            )}
          </div>
          <div>
            <h4 className="mb-1 text-sm text-muted">Used with</h4>
            <ul>
              {linked.map((other) => (
                <li key={other.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(other.id)}
                    className="group flex min-h-11 w-full items-center gap-3 text-left text-[0.9375rem] transition-colors hover:text-accent focus-visible:-outline-offset-2 sm:min-h-9"
                  >
                    <other.icon aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-accent" />
                    {other.name}
                    <ChevronRight
                      aria-hidden
                      className="size-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-3 font-display text-sm text-ink">
        <button
          type="button"
          aria-label={`Previous: ${step(-1).name}`}
          onClick={() => onSelect(step(-1).id)}
          className="flex min-h-11 items-center gap-1.5 pr-3 transition-colors hover:text-accent"
        >
          <ChevronLeft aria-hidden className="size-4" />
          Previous
        </button>
        <p className="font-data text-muted">
          {index + 1} of {capabilities.length}
        </p>
        <button
          type="button"
          aria-label={`Next: ${step(1).name}`}
          onClick={() => onSelect(step(1).id)}
          className="flex min-h-11 items-center gap-1.5 pl-3 transition-colors hover:text-accent"
        >
          Next
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
