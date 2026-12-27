"use client";

import { animate, motionValue, type MotionValue } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useMotionAllowed } from "@/lib/settings";
import { playCue } from "@/lib/sound";

/** "arriving" is the short moment when the room is visible before the card opens. */
export type CardPhase = "arriving" | "open" | "closed";

type Scan = {
  /** 0 at the top of the record, 1 once the beam has passed everything. */
  progress: MotionValue<number>;
  complete: boolean;
  /** Counts animated scans, so the opening glitch can restart with each one. */
  run: number;
  phase: CardPhase;
  /** Counts openings. Each one gets a fresh card, so a closing card is never reused half collapsed. */
  opening: number;
  /** False until the visitor opens or closes the card. Focus is only moved after that. */
  touched: boolean;
  open: () => void;
  close: () => void;
  replay: () => void;
};

const ScanContext = createContext<Scan | null>(null);

const SCAN_SECONDS = 4.6;
const ARRIVE_MS = 850;

export function ScanProvider({ children }: { children: ReactNode }) {
  const [progress] = useState(() => motionValue(0));
  const [complete, setComplete] = useState(false);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<CardPhase>("arriving");
  const [opening, setOpening] = useState(0);
  const [touched, setTouched] = useState(false);
  const running = useRef<ReturnType<typeof animate> | null>(null);
  const motionAllowed = useMotionAllowed();

  const start = useCallback(
    (duration: number) => {
      running.current?.stop();
      progress.set(0);
      if (duration > 0) setRun((value) => value + 1);
      running.current = animate(progress, 1, {
        duration,
        ease: "linear",
        onComplete: () => {
          running.current = null;
          setComplete(true);
          if (duration > 0) playCue("confirm");
        },
      });
    },
    [progress],
  );

  // The timer also lets a saved or system "no motion" choice load before anything moves.
  useEffect(() => {
    if (phase !== "arriving") return;
    const timer = window.setTimeout(
      () => {
        setPhase("open");
        start(motionAllowed ? SCAN_SECONDS : 0);
      },
      motionAllowed ? ARRIVE_MS : 0,
    );
    return () => window.clearTimeout(timer);
  }, [motionAllowed, phase, start]);

  // Turning animation off during a scan finishes it straight away.
  useEffect(() => {
    if (!motionAllowed && running.current) start(0);
  }, [motionAllowed, start]);

  useEffect(() => () => running.current?.stop(), []);

  const open = useCallback(() => {
    setTouched(true);
    setComplete(false);
    setPhase("arriving");
    setOpening((value) => value + 1);
    playCue("scan");
  }, []);

  const close = useCallback(() => {
    running.current?.stop();
    running.current = null;
    setTouched(true);
    setPhase("closed");
    playCue("tick");
  }, []);

  const replay = useCallback(() => {
    setComplete(false);
    playCue("scan");
    start(motionAllowed ? SCAN_SECONDS : 0);
  }, [motionAllowed, start]);

  const value = useMemo(
    () => ({ progress, complete, run, phase, opening, touched, open, close, replay }),
    [progress, complete, run, phase, opening, touched, open, close, replay],
  );
  return <ScanContext value={value}>{children}</ScanContext>;
}

export function useScan(): Scan {
  const scan = useContext(ScanContext);
  if (!scan) throw new Error("useScan must be used inside ScanProvider");
  return scan;
}
