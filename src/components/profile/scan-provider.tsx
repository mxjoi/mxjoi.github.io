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

type Scan = {
  /** 0 at the top of the record, 1 once the beam has passed everything. */
  progress: MotionValue<number>;
  complete: boolean;
  /** Counts animated scans, so the opening glitch can restart with each one. */
  run: number;
  replay: () => void;
};

const ScanContext = createContext<Scan | null>(null);

const SCAN_SECONDS = 4.6;

export function ScanProvider({ children }: { children: ReactNode }) {
  const [progress] = useState(() => motionValue(0));
  const [complete, setComplete] = useState(false);
  const [run, setRun] = useState(0);
  const running = useRef<ReturnType<typeof animate> | null>(null);
  const motionAllowed = useMotionAllowed();

  const start = useCallback(
    (duration: number) => {
      running.current?.stop();
      progress.set(0);
      running.current = animate(progress, 1, {
        duration,
        ease: "linear",
        onPlay: () => {
          if (duration > 0) setRun((value) => value + 1);
        },
        onComplete: () => {
          setComplete(true);
          if (duration > 0) playCue("confirm");
        },
      });
    },
    [progress],
  );

  useEffect(() => {
    // Wait one frame so a saved or system "no motion" choice is known before anything moves.
    const frame = requestAnimationFrame(() => start(motionAllowed ? SCAN_SECONDS : 0));
    return () => {
      cancelAnimationFrame(frame);
      running.current?.stop();
    };
  }, [motionAllowed, start]);

  const replay = useCallback(() => {
    setComplete(false);
    playCue("scan");
    start(motionAllowed ? SCAN_SECONDS : 0);
  }, [motionAllowed, start]);

  const value = useMemo(() => ({ progress, complete, run, replay }), [progress, complete, run, replay]);
  return <ScanContext value={value}>{children}</ScanContext>;
}

export function useScan(): Scan {
  const scan = useContext(ScanContext);
  if (!scan) throw new Error("useScan must be used inside ScanProvider");
  return scan;
}
