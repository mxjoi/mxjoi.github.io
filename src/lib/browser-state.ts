"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

function subscribeSecond(listener: () => void) {
  const timer = window.setInterval(listener, 250);
  return () => window.clearInterval(timer);
}

/** Current time to the second, or null while prerendering. */
export function useNow(): Date | null {
  const seconds = useSyncExternalStore(
    subscribeSecond,
    () => Math.floor(Date.now() / 1000),
    () => 0,
  );
  return seconds ? new Date(seconds * 1000) : null;
}

/** The id of the section currently crossing the upper part of the screen. */
export function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(",");

  useEffect(() => {
    const list = key.split(",");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const line = window.innerHeight * 0.25;
      // The last sections share one screen, so a link to one of them can reach the end of the page.
      const linked = document.getElementById(window.location.hash.slice(1));
      const linkedTop = linked?.getBoundingClientRect().top ?? -1;
      const showsLinked =
        linked && list.includes(linked.id) && linkedTop > -4 && linkedTop < window.innerHeight / 2;
      const passed = list.filter((id) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top <= line;
      });
      if (atEnd) setActive(showsLinked ? linked.id : list[list.length - 1]);
      else setActive(passed.at(-1) ?? list[0]);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [key]);

  return active;
}
