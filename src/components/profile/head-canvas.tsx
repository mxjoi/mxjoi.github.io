"use client";

import { useEffect, useRef } from "react";
import { HEAD_BOTTOM, HEAD_SAMPLES, HEAD_TOP, getHeadModel, type HeadRow } from "@/lib/head-model";
import { useMotionAllowed } from "@/lib/settings";

const LEVELS = 32;
/** Distance between printed lines in CSS pixels, before the row limits apply. */
const LINE_SPACING = 3.5;
/** Light from the upper left, in front of the subject. */
const LIGHT = { x: -0.52, y: -0.44, z: 0.73 };

/** Draws a head in thin lines of light that turns and nods towards the mouse. */
export function HeadCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
    let pointerPitch = 0;
    let yaw = 0;
    let pitch = 0;
    let visible = true;

    const draw = () => {
      request = 0;
      yaw += (pointerYaw - yaw) * 0.12;
      pitch += (pointerPitch - pitch) * 0.12;
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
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
          const y = (samples[at + 1] - HEAD_TOP - z * (0.1 - pitch)) * scale;
          if (joined) {
            const lit = Math.max(0, nx * LIGHT.x + samples[at + 4] * LIGHT.y + nz * LIGHT.z);
            const edge = (1 - nz) ** 3 * 0.3;
            const shade = Math.min(1, 0.06 + lit ** 1.6 * 0.8 + edge);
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
      // Follows the accent colour chosen in Settings.
      context.strokeStyle = getComputedStyle(canvas).color;
      context.lineWidth = (height / Math.max(1, rowsFor(height))) * 0.5;
      levels.forEach((path, level) => {
        context.globalAlpha = ((level + 0.5) / LEVELS) * 0.7;
        context.stroke(path);
      });

      if (motionAllowed) schedule();
    };

    const schedule = () => {
      if (visible) request ||= requestAnimationFrame(draw);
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
      pointerYaw = Math.max(-1, Math.min(1, offset)) * 1.7;
      pointerPitch = (event.clientY / window.innerHeight - 0.5) * 0.5;
      schedule();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    // Stop drawing while the head is off screen.
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    visibility.observe(canvas);
    if (motionAllowed) window.addEventListener("pointermove", follow, { passive: true });

    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", follow);
    };
  }, [motionAllowed]);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full text-accent" />;
}

function rowsFor(height: number): number {
  return Math.round(Math.min(170, Math.max(84, height / LINE_SPACING)));
}
