"use client";

import { animate, motion, motionValue, useTransform, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Corners } from "@/components/ui/corners";
import { EditableText } from "@/components/ui/editable-text";
import { capabilities } from "@/content/profile";
import { todo, type Capability, type CapabilityId } from "@/content/types";
import { useMotionAllowed, useSettings } from "@/lib/settings";
import { playCue } from "@/lib/sound";
import { Hologram } from "./hologram";
import { Typed } from "./typed";

const READ_SECONDS = 1.2;
const TITLE_ID = "capability-card-title";
const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Props = {
  item: Capability;
  /** The tile the card grows out of and shrinks back into. */
  origin: RefObject<HTMLElement | null>;
  onSelect: (id: CapabilityId) => void;
  onClosed: () => void;
};

/** The transform that places the card over its tile. */
function overTile(card: HTMLElement, tile: HTMLElement | null) {
  if (!tile) return "translate(0px, 0px) scale(0.94)";
  const from = tile.getBoundingClientRect();
  // The dialog itself never moves, so its box is right even while the card is in motion.
  const to = (card.closest("dialog") ?? card).getBoundingClientRect();
  const x = from.x + from.width / 2 - (to.x + to.width / 2);
  const y = from.y + from.height / 2 - (to.y + to.height / 2);
  return `translate(${x}px, ${y}px) scale(${Math.min(0.9, Math.max(0.3, from.width / to.width))})`;
}

/** A skill's record. It grows out of the selected tile and shrinks back into it when closed. */
export function CapabilityCard({ item, origin, onSelect, onClosed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const direction = useRef(1);
  const lastHeight = useRef(0);
  const motionAllowed = useMotionAllowed();
  const { crt } = useSettings();
  // The details on screen. They follow the selected skill once the previous ones have faded.
  const [shown, setShown] = useState({ item, from: 0 });

  useEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    element.showModal();
    // Some browsers would focus the scrolling area instead.
    element.querySelector<HTMLButtonElement>("[data-close]")?.focus({ preventScroll: true });
    // Reading the style first gives the backdrop a starting point to fade from.
    void getComputedStyle(element, "::backdrop").backgroundColor;
    element.dataset.lit = "";
    if (motionAllowed && frame.current) {
      frame.current.animate(
        [
          { transform: overTile(frame.current, origin.current), opacity: 0 },
          { opacity: 1, offset: 0.4 },
          { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
        ],
        { duration: 560, easing: SETTLE },
      );
    }
  }, [motionAllowed, origin]);

  useEffect(() => {
    if (shown.item === item) return;
    let current = true;
    const leaving = motionAllowed
      ? body.current?.animate(
          { opacity: 0, transform: `translateX(${direction.current * -14}px)` },
          { duration: 140, easing: "ease-in", fill: "forwards" },
        )
      : undefined;
    Promise.resolve(leaving?.finished).then(
      () => {
        if (!current) return;
        lastHeight.current = body.current?.offsetHeight ?? 0;
        setShown({ item, from: direction.current });
      },
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, [item, motionAllowed, shown.item]);

  useLayoutEffect(() => {
    const element = body.current;
    const before = lastHeight.current;
    if (!element || !before) return;
    scroller.current?.scrollTo({ top: 0, behavior: "instant" });
    const after = element.offsetHeight;
    if (!motionAllowed || before === after) return;
    element.animate(
      [
        { height: `${before}px`, overflow: "clip" },
        { height: `${after}px`, overflow: "clip" },
      ],
      { duration: 380, easing: SETTLE },
    );
  }, [motionAllowed, shown]);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    playCue("tick");
    const card = frame.current;
    delete dialog.current?.dataset.lit;
    if (motionAllowed && card) {
      // Starts from wherever the card is now, so closing it early does not jump.
      const { transform, opacity } = getComputedStyle(card);
      const shrinking = card.animate(
        [
          { transform: transform === "none" ? "translate(0px, 0px) scale(1)" : transform, opacity },
          { opacity, offset: 0.45 },
          { transform: overTile(card, origin.current), opacity: 0 },
        ],
        { duration: 380, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
      );
      await shrinking.finished.catch(() => undefined);
    }
    // Closing the dialog returns focus to the tile that opened it.
    dialog.current?.close();
  };

  const index = capabilities.indexOf(item);
  const step = (by: number) => capabilities[(index + by + capabilities.length) % capabilities.length];
  const go = (id: CapabilityId, towards: number) => {
    direction.current = towards;
    onSelect(id);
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
      <div
        ref={frame}
        data-skill-frame
        className="relative border border-line/70 bg-ground text-accent will-change-transform"
      >
        <Corners />
        <div
          ref={scroller}
          className="relative max-h-[calc(100dvh-2rem)] overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-signal/50">
            <p className="font-data text-xs font-medium tracking-[0.28em] text-signal uppercase">
              Capability file
            </p>
            <button
              type="button"
              data-close
              aria-label="Close capability card"
              onClick={() => void close()}
              className="-mr-3 grid size-11 place-items-center text-signal transition-colors hover:text-ink focus-visible:-outline-offset-4"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>

          <div key={shown.item.id} ref={body}>
            <CardBody item={shown.item} from={shown.from} onSelect={(id) => go(id, 1)} />
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-line pt-3 font-display text-sm text-ink">
            <button
              type="button"
              aria-label={`Previous: ${step(-1).name}`}
              onClick={() => go(step(-1).id, -1)}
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
              onClick={() => go(step(1).id, 1)}
              className="flex min-h-11 items-center gap-1.5 pl-3 transition-colors hover:text-accent"
            >
              Next
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
        {crt && <div aria-hidden className="plate-lines pointer-events-none absolute inset-0" />}
      </div>
    </dialog>
  );
}

type BodyProps = {
  item: Capability;
  /** 0 when the card has just opened, otherwise the side the details glide in from. */
  from: number;
  onSelect: (id: CapabilityId) => void;
};

function CardBody({ item, from, onSelect }: BodyProps) {
  const [progress] = useState(() => motionValue(0));
  const motionAllowed = useMotionAllowed();
  const title = useRef<HTMLHeadingElement>(null);
  const beam = useTransform(progress, [0.05, 0.85], ["0%", "100%"]);
  const beamOpacity = useTransform(progress, [0, 0.15, 0.7, 0.9], [0, 1, 1, 0]);

  const linked = capabilities.filter((other) => item.links.includes(other.id));
  const toolsLabel = item.toolsLabel ?? "Tools";
  const facts = [
    { label: "Type", value: item.kind },
    {
      label: toolsLabel,
      value:
        item.tools === null ? "–" : item.tools.length > 0 ? `${item.tools.length} listed` : "Not listed yet",
    },
    { label: "Used with", value: `${linked.length} ${linked.length === 1 ? "area" : "areas"}` },
  ];

  const group: Variants = {
    ready: { transition: { delayChildren: from === 0 ? 0.16 : 0, staggerChildren: 0.055 } },
  };
  const part: Variants = {
    waiting: from === 0 ? { opacity: 0, y: 12 } : { opacity: 0, x: from * 18 },
    ready: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: motionAllowed ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] },
    },
  };

  useEffect(() => {
    const reading = animate(progress, 1, { duration: motionAllowed ? READ_SECONDS : 0, ease: "linear" });
    return () => reading.stop();
  }, [motionAllowed, progress]);

  useEffect(() => {
    // A linked skill's button is replaced along with the details, so focus goes to the new title.
    if (!document.activeElement?.closest("[data-skill-card]")) title.current?.focus({ preventScroll: true });
  }, []);

  return (
    <motion.div variants={group} initial={motionAllowed ? "waiting" : false} animate="ready">
      <motion.div variants={part} className="mt-3 flex items-baseline gap-x-4 font-data">
        <span aria-hidden className="text-xl text-signal sm:text-2xl">
          {String(capabilities.indexOf(item) + 1).padStart(3, "0")}
        </span>
        <h3
          ref={title}
          id={TITLE_ID}
          tabIndex={-1}
          className="title-signal text-[clamp(1.375rem,4.5vw,2.125rem)] leading-tight font-medium text-ink outline-none"
        >
          <Typed text={item.name} from={0.1} to={0.55} progress={progress} />
        </h3>
      </motion.div>

      <div className="mt-5 grid gap-x-7 gap-y-6 sm:grid-cols-[12.5rem_minmax(0,1fr)] md:grid-cols-[12.5rem_8rem_minmax(0,1fr)]">
        <motion.div variants={part} className="relative flex items-center overflow-hidden bg-panel/70 pt-2">
          <div className="w-full pt-5 max-sm:[zoom:0.7]">
            <Hologram icon={item.icon} projection={item.id} />
          </div>
          <motion.span
            aria-hidden
            style={{ top: beam, opacity: beamOpacity }}
            className="absolute inset-x-0 h-px bg-signal shadow-[0_0_0.75rem_0.15rem_var(--signal)]"
          />
          <Corners weight="border-2" />
        </motion.div>

        <motion.dl variants={part} className="grid grid-cols-3 gap-x-4 self-start text-ink sm:grid-cols-1">
          {facts.map((fact) => (
            <div key={fact.label} className="border-b border-line py-2">
              <dt className="text-[0.8125rem] text-muted">{fact.label}</dt>
              <dd className="mt-0.5 font-data text-sm font-medium">{fact.value}</dd>
            </div>
          ))}
        </motion.dl>

        <motion.div variants={part} className="space-y-5 text-ink sm:col-span-2 md:col-span-1">
          <p className="leading-relaxed">{item.summary}</p>
          <div>
            <h4 className="mb-2 text-sm text-muted">{toolsLabel}</h4>
            {item.tools === null ? null : item.tools.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {item.tools.map((tool) => (
                  <li
                    key={tool}
                    className="border border-line bg-panel px-2.5 py-1 font-data text-[0.8125rem]"
                  >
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
    </motion.div>
  );
}
