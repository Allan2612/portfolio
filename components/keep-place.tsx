"use client";

import { useEffect } from "react";

const KEY = "lang-switch-place";
// Both languages build each page from the same parts in the same order, so the n-th block matches.
// The case study's side column is sticky (always "on screen"), so it cannot mark the place.
const BLOCKS = "main :is(h1, h2, h3, p, li, figure):not(.split-side *)";

const visibleBlocks = () => [...document.querySelectorAll<HTMLElement>(BLOCKS)].filter((el) => el.getClientRects().length > 0);
const fullReading = () => document.getElementById("reading-full") as HTMLInputElement | null;

/**
 * The language switch is a full page load, which starts at the top. Before it, this saves the block at
 * the top of the screen (and the home page's reading mode); the page in the other language scrolls back to it.
 */
export function KeepPlace() {
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      sessionStorage.removeItem(KEY);
      if (saved && !location.hash) {
        const place = JSON.parse(saved);
        if (place.path === location.pathname) {
          const full = fullReading();
          if (place.full && full) full.checked = true;
          const blocks = visibleBlocks();
          const target = blocks.length === place.count ? blocks[place.index] : undefined;
          const top = target
            ? target.getBoundingClientRect().top + window.scrollY - place.offset
            : place.ratio * (document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top, behavior: "instant" });
        }
      }
    } catch {
      // No storage (private mode, blocked): the switch simply starts at the top.
    }

    const save = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>(".lang-switch a");
      if (!link || window.scrollY === 0) return;
      const blocks = visibleBlocks();
      const index = blocks.findIndex((el) => el.getBoundingClientRect().bottom > 0);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      try {
        sessionStorage.setItem(
          KEY,
          JSON.stringify({
            path: link.pathname,
            index,
            count: blocks.length,
            offset: index >= 0 ? blocks[index].getBoundingClientRect().top : 0,
            ratio: scrollable > 0 ? window.scrollY / scrollable : 0,
            full: fullReading()?.checked ?? false,
          }),
        );
      } catch {}
    };
    document.addEventListener("click", save);
    return () => document.removeEventListener("click", save);
  }, []);

  return null;
}
