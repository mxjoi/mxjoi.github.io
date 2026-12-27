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
  replay: () => void;
};

const ScanContext = createContext<Scan | null>(null);

const SCAN_SECONDS = 3.2;

export function ScanProvider({ children }: { children: ReactNode }) {
  const [progress] = useState(() => motionValue(0));
  const [complete, setComplete] = useState(false);
  const running = useRef<ReturnType<typeof animate> | null>(null);
  const motionAllowed = useMotionAllowed();

  const start = useCallback(
    (duration: number) => {
      running.current?.stop();
      progress.set(0);
      running.current = animate(progress, 1, {
        duration,
        ease: [0.45, 0.05, 0.4, 1],
        onComplete: () => {
          setComplete(true);
          if (duration > 0) playCue("confirm");
        },
      });
    },
    [progress],
  );

  useEffect(() => {
    start(motionAllowed ? SCAN_SECONDS : 0);
    return () => running.current?.stop();
  }, [motionAllowed, start]);

  const replay = useCallback(() => {
    setComplete(false);
    playCue("scan");
    start(motionAllowed ? SCAN_SECONDS : 0);
  }, [motionAllowed, start]);

  const value = useMemo(() => ({ progress, complete, replay }), [progress, complete, replay]);
  return <ScanContext value={value}>{children}</ScanContext>;
}

export function useScan(): Scan {
  const scan = useContext(ScanContext);
  if (!scan) throw new Error("useScan must be used inside ScanProvider");
  return scan;
}
