"use client";

import { useEffect, useRef } from "react";
import { useMotionAllowed } from "@/lib/settings";

/** Size of one character cell in CSS pixels. */
const CELL = { width: 12, height: 17 };
/** How far the mouse or finger lights up the grid, in CSS pixels. */
const REACH = 34;
/** Seconds for the trail, and the current that carries it, to fade to about a third. */
const FADE = 0.62;
const CURRENT_FADE = 0.45;
const SHADES = 8;

/** Characters on a fixed grid that light up behind the mouse or finger, drift a little and fade. Decorative. */
export function PointerTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!motionAllowed || !canvas || !context) return;

    let columns = 0;
    let rows = 0;
    let light = new Float32Array(0);
    let flowX = new Float32Array(0);
    let flowY = new Float32Array(0);
    let next = [light, flowX, flowY];
    let last: { x: number; y: number; time: number } | null = null;
    let request = 0;
    let before = 0;

    /** Reads a field between cells. */
    const sample = (field: Float32Array, x: number, y: number) => {
      const cx = Math.min(columns - 1.001, Math.max(0, x));
      const cy = Math.min(rows - 1.001, Math.max(0, y));
      const left = Math.floor(cx);
      const top = Math.floor(cy);
      const fx = cx - left;
      const fy = cy - top;
      const at = top * columns + left;
      return (
        (field[at] * (1 - fx) + field[at + 1] * fx) * (1 - fy) +
        (field[at + columns] * (1 - fx) + field[at + columns + 1] * fx) * fy
      );
    };

    const draw = (now: number) => {
      request = 0;
      const seconds = Math.min(0.05, (now - before) / 1000);
      before = now;
      const keep = Math.exp(-seconds / FADE);
      const carry = Math.exp(-seconds / CURRENT_FADE);
      const [nextLight, nextX, nextY] = next;
      const shades = Array.from({ length: SHADES }, () => [] as [string, number, number][]);
      let alive = false;

      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const at = row * columns + column;
          const x = column - flowX[at] * seconds;
          const y = row - flowY[at] * seconds;
          const value = sample(light, x, y) * keep;
          nextLight[at] = value;
          nextX[at] = sample(flowX, x, y) * carry;
          nextY[at] = sample(flowY, x, y) * carry;
          if (value < 0.07) continue;
          alive = true;
          // Each cell always shows the same digit, so nothing flickers.
          const digit = (column * 7 + row * 13) % 5 < 2 ? "1" : "0";
          const character = value > 0.5 ? digit : value > 0.24 ? ">" : "_";
          shades[Math.min(SHADES - 1, Math.floor(value * SHADES))].push([character, column, row]);
        }
      }
      next = [light, flowX, flowY];
      [light, flowX, flowY] = [nextLight, nextX, nextY];

      context.clearRect(0, 0, columns * CELL.width, rows * CELL.height);
      context.fillStyle = getComputedStyle(canvas).color;
      shades.forEach((characters, shade) => {
        context.globalAlpha = 0.24 + (shade / (SHADES - 1)) * 0.52;
        for (const [character, column, row] of characters) {
          context.fillText(character, (column + 0.5) * CELL.width, (row + 0.5) * CELL.height);
        }
      });

      if (alive) request = requestAnimationFrame(draw);
      else {
        light.fill(0);
        flowX.fill(0);
        flowY.fill(0);
      }
    };

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      columns = Math.max(2, Math.ceil(width / CELL.width));
      rows = Math.max(2, Math.ceil(height / CELL.height));
      const field = () => new Float32Array(columns * rows);
      [light, flowX, flowY] = [field(), field(), field()];
      next = [field(), field(), field()];
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.font = `500 12px ${getComputedStyle(canvas).fontFamily}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
    };

    /** Lights the cells around one point and sets them drifting the way the mouse went. */
    const touch = (x: number, y: number, speedX: number, speedY: number) => {
      const spanX = Math.ceil((REACH * 2) / CELL.width);
      const spanY = Math.ceil((REACH * 2) / CELL.height);
      const column = Math.floor(x / CELL.width);
      const row = Math.floor(y / CELL.height);
      for (let r = Math.max(0, row - spanY); r <= Math.min(rows - 1, row + spanY); r++) {
        for (let c = Math.max(0, column - spanX); c <= Math.min(columns - 1, column + spanX); c++) {
          const dx = (c + 0.5) * CELL.width - x;
          const dy = (r + 0.5) * CELL.height - y;
          const glow = Math.exp(-(dx * dx + dy * dy) / (REACH * REACH));
          const at = r * columns + c;
          light[at] = Math.max(light[at], glow);
          flowX[at] += (speedX - flowX[at]) * glow * 0.4;
          flowY[at] += (speedY - flowY[at]) * glow * 0.4;
        }
      }
    };

    const start = () => {
      if (request) return;
      before = performance.now();
      request = requestAnimationFrame(draw);
    };

    const follow = ({ clientX, clientY }: { clientX: number; clientY: number }, time: number) => {
      const bounds = canvas.getBoundingClientRect();
      const point = { x: clientX - bounds.left, y: clientY - bounds.top, time };
      const from = last;
      last = point;
      const outside = point.y < -REACH || point.y > bounds.height + REACH;
      if (outside || !from || point.time - from.time > 400) return;
      const distance = Math.hypot(point.x - from.x, point.y - from.y);
      if (distance === 0) return;
      const pace = Math.max(0.004, (point.time - from.time) / 1000);
      const limit = (value: number) => Math.max(-9, Math.min(9, value * 0.12));
      const speedX = limit((point.x - from.x) / CELL.width / pace);
      const speedY = limit((point.y - from.y) / CELL.height / pace);
      const steps = Math.ceil(distance / 10);
      for (let step = 1; step <= steps; step++) {
        const part = step / steps;
        touch(from.x + (point.x - from.x) * part, from.y + (point.y - from.y) * part, speedX, speedY);
      }
      start();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "mouse") follow(event, event.timeStamp);
    };
    // Touch events keep coming while the page scrolls. Pointer events stop there.
    const drag = (event: TouchEvent) => follow(event.touches[0], event.timeStamp);
    const press = (event: TouchEvent) => {
      last = null;
      drag(event);
      if (!last) return;
      const { x, y } = last;
      if (y > -REACH && y < canvas.clientHeight + REACH) {
        touch(x, y, 0, 0);
        start();
      }
    };
    const leave = () => {
      last = null;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("touchstart", press, { passive: true });
    window.addEventListener("touchmove", drag, { passive: true });
    window.addEventListener("touchend", leave);
    window.addEventListener("touchcancel", leave);
    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("touchstart", press);
      window.removeEventListener("touchmove", drag);
      window.removeEventListener("touchend", leave);
      window.removeEventListener("touchcancel", leave);
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [motionAllowed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-trail
      className="pointer-events-none absolute inset-0 -z-2 size-full font-code text-accent"
    />
  );
}
