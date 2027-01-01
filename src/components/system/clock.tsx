"use client";

import { useNow } from "@/lib/browser-state";

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** The visitor's own date and time. */
export function Clock() {
  const now = useNow();

  return (
    <div className="flex items-center justify-between gap-5 font-data text-[0.8125rem] whitespace-nowrap tabular-nums">
      <time dateTime={now ? now.toISOString().slice(0, 10) : undefined} className="text-muted">
        {now ? dayFormat.format(now) : "-- --- ----"}
      </time>
      <time aria-label="Local time">{now ? timeFormat.format(now) : "--:--:--"}</time>
    </div>
  );
}
