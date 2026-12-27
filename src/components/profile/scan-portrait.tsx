"use client";

import { useEffect, useRef, type RefObject } from "react";
import { RELIEF_BOTTOM, RELIEF_TOP, getHeadRelief, type ReliefRow } from "@/lib/head-relief";
import { useMotionAllowed, useSettings } from "@/lib/settings";
import { useScan } from "./scan-provider";

const LEVELS = 12;
/** Distance between scan lines in CSS pixels, before the row limits apply. */
const LINE_SPACING = 5.5;
/** Light from the upper left, slightly in front of the subject. */
const LIGHT = { x: -0.58, y: -0.42, z: 0.7 };

type Props = {
  /** The figure is centred on this element. The scan lines fill the whole canvas. */
  frame: RefObject<HTMLElement | null>;
  /** Draw only the lines and the beam, for use over a real photograph. */
  linesOnly?: boolean;
};

export function ScanPortrait({ frame, linesOnly = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { progress } = useScan();
  const { accent } = useSettings();
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let relief: ReliefRow[] = [];
    let request = 0;
    let pointerYaw = 0;
    let yaw = 0;
    let box = { width: 0, height: 0, centre: 0, top: 0, figure: 0 };
    let colors = { accent: "#78dce8", signal: "#dda45b" };

    const measure = () => {
      const bounds = canvas.getBoundingClientRect();
      const target = frame.current?.getBoundingClientRect() ?? bounds;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bounds.width * ratio);
      canvas.height = Math.round(bounds.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      box = {
        width: bounds.width,
        height: bounds.height,
        centre: target.left - bounds.left + target.width / 2,
        top: target.top - bounds.top,
        figure: target.height,
      };
      relief = getHeadRelief(Math.round(Math.min(150, Math.max(96, box.figure / LINE_SPACING))));
      const style = getComputedStyle(document.documentElement);
      colors = {
        accent: style.getPropertyValue("--accent").trim() || colors.accent,
        signal: style.getPropertyValue("--signal").trim() || colors.signal,
      };
    };

    const draw = () => {
      request = 0;
      const scan = progress.get();
      yaw += (pointerYaw - yaw) * 0.12;
      const angle = yaw + (1 - scan) * -0.5;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const scale = box.figure / (RELIEF_BOTTOM - RELIEF_TOP);
      const beam = scan * box.height;

      context.clearRect(0, 0, box.width, box.height);
      context.lineWidth = 1;

      const levels = Array.from({ length: LEVELS }, () => new Path2D());
      const flat = new Path2D();
      const spacing = scale * (relief[1].y - relief[0].y);

      for (let y = box.top - spacing; y > 0; y -= spacing) {
        flat.moveTo(0, y);
        flat.lineTo(box.width, y);
      }
      for (let y = box.top + box.figure + spacing; y < box.height; y += spacing) {
        flat.moveTo(0, y);
        flat.lineTo(box.width, y);
      }

      for (const row of relief) {
        const base = box.top + (row.y - RELIEF_TOP) * scale;
        let left = Infinity;
        let right = -Infinity;

        if (!linesOnly) {
          const reached = base <= beam;
          const fade = Math.min(1, Math.max(0, (RELIEF_BOTTOM - row.y) / 0.5));
          let previous: { x: number; y: number } | null = null;
          for (const point of row.points) {
            if (!point) {
              previous = null;
              continue;
            }
            const nz = point.nz * cos - point.nx * sin;
            const nx = point.nx * cos + point.nz * sin;
            const x = box.centre + (point.x * cos + point.z * sin) * scale;
            const y = base - point.z * scale * 0.2;
            left = Math.min(left, x);
            right = Math.max(right, x);
            if (nz < 0.04) {
              previous = null;
              continue;
            }
            if (previous) {
              const lit = Math.max(0, nx * LIGHT.x + point.ny * LIGHT.y + nz * LIGHT.z);
              const rim = (1 - nz) ** 3 * 0.35;
              const value = reached ? 0.07 + 0.93 * lit ** 1.7 + rim : 0.12;
              const level = Math.min(LEVELS - 1, Math.floor(value * fade * LEVELS));
              if (level >= 0) {
                levels[level].moveTo(previous.x, previous.y);
                levels[level].lineTo(x, y);
              }
            }
            previous = { x, y };
          }
        }

        const gap = 10;
        if (left < right) {
          flat.moveTo(0, base);
          flat.lineTo(Math.max(0, left - gap), base);
          flat.moveTo(Math.min(box.width, right + gap), base);
          flat.lineTo(box.width, base);
        } else {
          flat.moveTo(0, base);
          flat.lineTo(box.width, base);
        }
      }

      context.strokeStyle = colors.accent;
      context.globalAlpha = 0.055;
      context.stroke(flat);
      context.lineWidth = 1.25;
      levels.forEach((path, level) => {
        context.globalAlpha = Math.min(1, (level + 0.7) / LEVELS);
        context.stroke(path);
      });

      if (scan > 0 && scan < 1) {
        const glow = context.createLinearGradient(0, beam - 70, 0, beam);
        glow.addColorStop(0, "transparent");
        glow.addColorStop(1, colors.signal);
        context.globalAlpha = 0.16;
        context.fillStyle = glow;
        context.fillRect(0, beam - 70, box.width, 70);
        context.globalAlpha = 0.95;
        context.fillStyle = colors.signal;
        context.fillRect(0, beam - 1, box.width, 1.5);
      }
      context.globalAlpha = 1;

      if (Math.abs(pointerYaw - yaw) > 0.002) schedule();
    };

    const schedule = () => {
      request ||= requestAnimationFrame(draw);
    };
    const resize = () => {
      measure();
      schedule();
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const offset = (event.clientX - box.centre) / window.innerWidth;
      pointerYaw = Math.max(-1, Math.min(1, offset)) * 0.42;
      schedule();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (frame.current) observer.observe(frame.current);
    const stopListening = progress.on("change", schedule);
    if (motionAllowed) window.addEventListener("pointermove", follow, { passive: true });

    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      stopListening();
      window.removeEventListener("pointermove", follow);
    };
  }, [accent, frame, linesOnly, motionAllowed, progress]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
}
