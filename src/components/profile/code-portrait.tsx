"use client";

import { useEffect, useRef } from "react";
import type { Portrait } from "@/content/types";
import { useMotionAllowed, useSettings } from "@/lib/settings";
import { useScan } from "./scan-provider";

const CELL = { width: 4, height: 6 };
const FRAME_MS = 1000 / 24;
/** Scan positions between which the falling characters build the portrait. */
const BUILD = { from: 0.04, to: 0.5 };
const TRAIL = 14;

/** Characters from sparse to dense. Brighter parts of the face use denser ones. */
const RAMP = [".:-'~", "=+<>/;!", "ILCTJ7YVZ?", "AXKDE5S2{}", "MXJOI#$%&@", "MWNQRBH08@#"];
const GLYPHS = RAMP.join("");
const STARTS = RAMP.map((_, index) => RAMP.slice(0, index).join("").length);

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const pickFrom = (group: number) => STARTS[group] + Math.floor(Math.random() * RAMP[group].length);

/** One row of every character in a single colour, so drawing one is only a copy. */
function characterSheet(color: string, family: string, ratio: number) {
  const width = Math.round(CELL.width * ratio);
  const height = Math.round(CELL.height * ratio);
  const canvas = document.createElement("canvas");
  canvas.width = width * GLYPHS.length;
  canvas.height = height;
  const context = canvas.getContext("2d") as CanvasRenderingContext2D;
  context.fillStyle = color;
  context.font = `700 ${CELL.height * 1.12 * ratio}px ${family}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  [...GLYPHS].forEach((glyph, index) => context.fillText(glyph, (index + 0.5) * width, height * 0.54, width));
  return { canvas, width, height };
}

/** Draws the portrait using nothing but falling letters, numbers and symbols. */
export function CodePortrait({ levels, label }: { levels: Portrait["levels"]; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { progress } = useScan();
  const { accent } = useSettings();
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let request = 0;
    let last = 0;
    let visible = true;
    let cancelled = false;

    const prepare = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * ratio));
      canvas.height = Math.max(1, Math.round(bounds.height * ratio));
      const color =
        getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#78dce8";
      const family = getComputedStyle(canvas).fontFamily;
      const sheets = {
        accent: characterSheet(color, family, ratio),
        light: characterSheet("#f2fbfc", family, ratio),
      };
      const columns = Math.ceil(canvas.width / sheets.accent.width);
      const rows = Math.ceil(canvas.height / sheets.accent.height);

      // The portrait fills the height and starts at the left edge.
      const step = levels.rows / rows;
      const across = (step * CELL.width) / CELL.height;
      const at = (x: number, y: number) =>
        x < 0 || x >= levels.columns || y >= levels.rows
          ? 0
          : parseInt(levels.data[Math.floor(y) * levels.columns + Math.floor(x)], 16) / 15;
      const light = new Float32Array(columns * rows);
      const glyphs = new Uint8Array(columns * rows);
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          let sum = 0;
          for (const dy of [0.17, 0.5, 0.83]) {
            for (const dx of [0.25, 0.75]) sum += at((column + dx) * across, (row + dy) * step);
          }
          const index = row * columns + column;
          light[index] = sum / 6;
          glyphs[index] = pickFrom(Math.min(RAMP.length - 1, Math.floor(light[index] * RAMP.length)));
        }
      }
      const rain = Array.from({ length: columns }, () => ({
        delay: Math.random() * 0.45,
        speed: 9 + Math.random() * 13,
        length: rows + 20 + Math.random() * 110,
        offset: Math.random() * 200,
      }));
      return { color, sheets, columns, rows, light, glyphs, rain };
    };
    let scene = prepare();

    const draw = (now: number) => {
      request = 0;
      if (motionAllowed && now - last < FRAME_MS) return schedule();
      last = now;

      const { color, sheets, columns, rows, light, glyphs, rain } = scene;
      const { width: w, height: h } = sheets.accent;
      const built = clamp((progress.get() - BUILD.from) / (BUILD.to - BUILD.from));
      const put = (sheet: typeof sheets.accent, glyph: number, column: number, row: number) =>
        context.drawImage(sheet.canvas, glyph * w, 0, w, h, column * w, row * h, w, h);

      if (motionAllowed) {
        // A few characters change now and then, always for one of similar density.
        const changes = glyphs.length * (built < 1 ? 0.015 : 0.0008);
        for (let count = 0; count < changes; count++) {
          const index = Math.floor(Math.random() * glyphs.length);
          glyphs[index] = pickFrom(Math.min(RAMP.length - 1, Math.floor(light[index] * RAMP.length)));
        }
      }

      context.clearRect(0, 0, canvas.width, canvas.height);
      const heads = rain.map(({ delay }) => ((built - delay) / 0.55) * (rows + 1));
      heads.forEach((head, column) => {
        for (let row = 0; row < Math.min(rows, head); row++) {
          const index = row * columns + column;
          const value = light[index];
          if (value < 0.07) continue;
          // A faint glow behind each character joins them into one face.
          context.fillStyle = color;
          context.globalAlpha = value ** 1.5 * 0.3;
          context.fillRect(column * w, row * h, w, h);
          context.globalAlpha = Math.min(1, 0.08 + value ** 1.3 * 1.05);
          put(value > 0.82 ? sheets.light : sheets.accent, glyphs[index], column, row);
        }
      });

      if (motionAllowed) {
        rain.forEach(({ speed, length, offset }, column) => {
          const falling = built < 1;
          const head = Math.floor(falling ? heads[column] : ((now / 1000) * speed + offset) % length);
          for (let tail = 0; tail < TRAIL; tail++) {
            const row = head - tail;
            if (row < 0 || row >= rows) continue;
            // Once the face is built, rain passes behind it rather than across it.
            const behind = falling ? 1 : 0.6 * (1 - clamp(light[row * columns + column] * 4));
            if (behind <= 0) continue;
            context.globalAlpha = (tail === 0 ? 1 : (1 - tail / TRAIL) * 0.65) * behind;
            const glyph = (column * 31 + row * 17) % GLYPHS.length;
            put(tail === 0 ? sheets.light : sheets.accent, glyph, column, row);
          }
        });
        schedule();
      }
    };

    const schedule = () => {
      if (visible) request ||= requestAnimationFrame(draw);
    };
    const rebuild = () => {
      if (cancelled) return;
      scene = prepare();
      last = 0;
      schedule();
    };

    schedule();
    void document.fonts.ready.then(rebuild);
    const resize = new ResizeObserver(rebuild);
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    visibility.observe(canvas);
    const stopListening = progress.on("change", schedule);

    return () => {
      cancelled = true;
      cancelAnimationFrame(request);
      resize.disconnect();
      visibility.disconnect();
      stopListening();
    };
  }, [accent, levels, motionAllowed, progress]);

  return (
    <canvas
      ref={canvasRef}
      data-matrix
      role="img"
      aria-label={label}
      className="absolute inset-0 size-full font-data"
    />
  );
}
