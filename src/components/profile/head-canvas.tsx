"use client";

import { useEffect, useRef } from "react";
import { HEAD_BOTTOM, HEAD_SAMPLES, HEAD_TOP, getHeadModel, type HeadRow } from "@/lib/head-model";
import { useMotionAllowed } from "@/lib/settings";
import { useScan } from "./scan-provider";

const LEVELS = 32;
/** Distance between printed lines in CSS pixels, before the row limits apply. */
const LINE_SPACING = 4.4;
/** Light from the upper left, in front of the subject. */
const LIGHT = { x: -0.52, y: -0.44, z: 0.73 };
/** The head completes its turn at this point in the scan, then holds still. */
export const TURN_ENDS = 0.62;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Prints the head in dark lines on the bright identity plate behind it. */
export function HeadCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { progress } = useScan();
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let model: HeadRow[] = [];
    let width = 0;
    let height = 0;
    let request = 0;
    let pointerYaw = 0;
    let yaw = 0;

    const draw = () => {
      request = 0;
      yaw += (pointerYaw - yaw) * 0.12;
      const turn = easeInOut(Math.min(1, progress.get() / TURN_ENDS));
      const angle = yaw - (1 - turn) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const scale = height / (HEAD_BOTTOM - HEAD_TOP);
      const levels = Array.from({ length: LEVELS }, () => new Path2D());

      for (const { samples } of model) {
        let px = 0;
        let py = 0;
        let joined = false;
        for (let index = 0; index <= HEAD_SAMPLES; index++) {
          const at = index * 6;
          const nz = samples[at + 5] * cos - samples[at + 3] * sin;
          if (nz < 0.02) {
            joined = false;
            continue;
          }
          const nx = samples[at + 3] * cos + samples[at + 5] * sin;
          const z = samples[at + 2] * cos - samples[at] * sin;
          const x = width / 2 + (samples[at] * cos + samples[at + 2] * sin) * scale;
          const y = (samples[at + 1] - HEAD_TOP - z * 0.1) * scale;
          if (joined) {
            const lit = Math.max(0, nx * LIGHT.x + samples[at + 4] * LIGHT.y + nz * LIGHT.z);
            const edge = (1 - nz) ** 3 * 0.3;
            const shade = Math.min(1, Math.max(0.05, 0.98 - lit * 0.88 + edge));
            const path = levels[Math.min(LEVELS - 1, Math.floor(shade * LEVELS))];
            path.moveTo(px, py);
            path.lineTo(x, y);
          }
          px = x;
          py = y;
          joined = true;
        }
      }

      context.clearRect(0, 0, width, height);
      context.strokeStyle = "#06161b";
      context.lineWidth = (height / Math.max(1, rowsFor(height))) * 0.74;
      levels.forEach((path, level) => {
        context.globalAlpha = ((level + 0.5) / LEVELS) * 0.9;
        context.stroke(path);
      });

      if (Math.abs(pointerYaw - yaw) > 0.002) schedule();
    };

    const schedule = () => {
      request ||= requestAnimationFrame(draw);
    };
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      model = getHeadModel(rowsFor(height));
      schedule();
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = canvas.getBoundingClientRect();
      const offset = (event.clientX - bounds.left - bounds.width / 2) / window.innerWidth;
      pointerYaw = Math.max(-1, Math.min(1, offset)) * 0.7;
      schedule();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const stopListening = progress.on("change", schedule);
    if (motionAllowed) window.addEventListener("pointermove", follow, { passive: true });

    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      stopListening();
      window.removeEventListener("pointermove", follow);
    };
  }, [motionAllowed, progress]);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />;
}

function rowsFor(height: number): number {
  return Math.round(Math.min(170, Math.max(84, height / LINE_SPACING)));
}
