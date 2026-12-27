"use client";

import { useEffect, useRef } from "react";
import {
  BEAK,
  COAT,
  EYE,
  MODEL_BOTTOM,
  MODEL_TOP,
  PALE,
  STRIDE,
  getPenguin,
  type Penguin,
} from "@/lib/penguin-model";
import { useMotionAllowed } from "@/lib/settings";

const LEVELS = 48;
/** Distance between printed lines in CSS pixels, before the row limits apply. */
const LINE_SPACING = 3.4;
/** Light from the upper left, in front of the subject. */
const LIGHT = { x: -0.5, y: -0.46, z: 0.73 };
/** Screen columns used to hide whatever is behind the beak, wings and feet. */
const COLUMNS = 480;

/** Draws a penguin in thin lines of light. It turns, and its eyes move, towards the mouse. */
export function PenguinCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let model: Penguin = [];
    let width = 0;
    let height = 0;
    let request = 0;
    let aimX = 0;
    let aimY = 0;
    let lookX = 0;
    let lookY = 0;
    let drawn = "";
    let visible = true;
    const depth = new Float32Array(COLUMNS);

    const draw = () => {
      request = 0;
      if (motionAllowed) schedule();
      lookX += (aimX - lookX) * 0.1;
      lookY += (aimY - lookY) * 0.1;
      const style = getComputedStyle(canvas);
      const accent = style.color;
      // Nothing is redrawn while the penguin is at rest.
      const state = [lookX.toFixed(4), lookY.toFixed(4), width, height, accent].join();
      if (state === drawn) return;
      drawn = state;

      const yaw = lookX * 1.05;
      const pitch = lookY * 0.16;
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const scale = height / (MODEL_BOTTOM - MODEL_TOP);
      const colors = [
        accent,
        style.getPropertyValue("--color-ink").trim() || "#dce5e6",
        style.getPropertyValue("--signal").trim(),
      ];
      const levels = colors.map(() => Array.from({ length: LEVELS }, () => new Path2D()));
      const column = (x: number) => Math.min(COLUMNS - 1, Math.max(0, Math.round((x / width) * COLUMNS)));

      const place = (samples: Float32Array, at: number) => {
        const z = samples[at + 2] * cos - samples[at] * sin;
        return {
          x: width / 2 + (samples[at] * cos + samples[at + 2] * sin) * scale,
          y: (samples[at + 1] - MODEL_TOP + z * (0.1 + pitch)) * scale,
          z,
        };
      };

      for (const slice of model) {
        depth.fill(-9);
        for (const samples of slice) {
          let before = column(place(samples, 0).x);
          for (let at = STRIDE; at < samples.length; at += STRIDE) {
            const { x, z } = place(samples, at);
            const here = column(x);
            for (let c = Math.min(here, before); c <= Math.max(here, before); c++) {
              depth[c] = Math.max(depth[c], z);
            }
            before = here;
          }
        }

        for (const samples of slice) {
          let from = place(samples, 0);
          for (let at = STRIDE; at < samples.length; at += STRIDE) {
            const to = place(samples, at);
            const start = from;
            from = to;
            const nz = samples[at + 5] * cos - samples[at + 3] * sin;
            if (nz < 0.02 || to.z < depth[column(to.x)] - 0.05) continue;
            const nx = samples[at + 3] * cos + samples[at + 5] * sin;
            const lit = Math.max(0, nx * LIGHT.x + samples[at + 4] * LIGHT.y + nz * LIGHT.z);
            const edge = (1 - nz) ** 3;

            let ink = samples[at + 6];
            let shade = 0;
            if (ink === EYE) {
              const u = samples[at + 7] - lookX * 0.036;
              const v = samples[at + 8] - lookY * 0.05;
              const pupil = (u / 0.04) ** 2 + (v / 0.055) ** 2 < 1;
              ink = pupil ? COAT : PALE;
              shade = pupil ? 0.02 : 1;
            } else if (ink === PALE) shade = 0.16 + lit * 0.72;
            else if (ink === BEAK) shade = 0.16 + lit * 0.84;
            else shade = 0.05 + lit ** 2 * 0.4 + edge * 0.5;

            const path = levels[ink][Math.min(LEVELS - 1, Math.floor(Math.min(1, shade) * LEVELS))];
            path.moveTo(start.x, start.y);
            path.lineTo(to.x, to.y);
          }
        }
      }

      context.clearRect(0, 0, width, height);
      context.lineWidth = Math.max(1, (scale * 2) / model.length / 1.9);
      levels.forEach((paths, ink) => {
        context.strokeStyle = colors[ink];
        paths.forEach((path, level) => {
          context.globalAlpha = ((level + 0.5) / LEVELS) * 0.9;
          context.stroke(path);
        });
      });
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
      model = getPenguin(rowsFor(height));
      drawn = "";
      schedule();
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = canvas.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) / (window.innerWidth / 2);
      aimX = Math.max(-1, Math.min(1, x));
      aimY = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - 0.4) * 2));
      schedule();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    // Stop drawing while the penguin is off screen.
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
  return Math.round(Math.min(180, Math.max(90, height / LINE_SPACING)));
}
