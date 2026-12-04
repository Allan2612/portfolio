"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Blocks already sorted into "on screen" or "hidden until it scrolls in", across routes.
const seen = new WeakSet<Element>();

/**
 * Page motion, re-armed on every route:
 * - [data-reveal] elements below the screen get .pending (hidden) and lose it once they scroll into view;
 *   nothing is hidden before this runs, so content never depends on it running;
 * - header links to #sections get aria-current while that section is on screen, and so does the
 *   case-study index (.toc) for the section being read;
 * - html.past-intro is set once the page title has scrolled out of view.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const show = (el: Element) => {
      el.classList.remove("pending");
      reveal.unobserve(el);
    };
    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && show(e.target)),
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    // Hide only what is still below the screen, so nothing already seen blinks. Blocks this never reaches
    // stay visible; blocks hidden on an earlier route are watched again.
    for (const el of document.querySelectorAll("[data-reveal]")) {
      if (!seen.has(el)) {
        seen.add(el);
        if (!reduced && el.getBoundingClientRect().top >= window.innerHeight) el.classList.add("pending");
      }
      if (el.classList.contains("pending")) reveal.observe(el);
    }
    // Backup for the observer: once a scroll ends, anything hidden that is on screen shows.
    const sweep = () =>
      document.querySelectorAll(".pending").forEach((el) => el.getBoundingClientRect().top < window.innerHeight && show(el));
    window.addEventListener("scrollend", sweep);

    const links = new Map<string, HTMLAnchorElement>();
    document.querySelectorAll<HTMLAnchorElement>('header nav a[href*="#"]').forEach((a) => {
      const id = a.hash.slice(1);
      if (id && a.pathname === window.location.pathname) links.set(id, a);
    });
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const a = links.get(e.target.id);
          if (!a) continue;
          if (e.isIntersecting) {
            links.forEach((other) => other.removeAttribute("aria-current"));
            a.setAttribute("aria-current", "location");
          } else if (a.getAttribute("aria-current")) {
            a.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });

    // Case-study index: the current section is the last heading above 40% of the screen height.
    const toc = [...document.querySelectorAll<HTMLAnchorElement>(".toc a")];
    const heads = toc.map((a) => document.getElementById(a.hash.slice(1)));
    const tocSpy = new IntersectionObserver(
      () => {
        const line = window.innerHeight * 0.4;
        const current = heads.findLastIndex((h) => h !== null && h.getBoundingClientRect().top < line);
        toc.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
      },
      { rootMargin: "0px 0px -60% 0px" },
    );
    heads.forEach((h) => h && tocSpy.observe(h));

    // html.past-intro once the page title has scrolled away: the header wordmark and "back to top" show then.
    const root = document.documentElement;
    const title = document.querySelector("main h1");
    const past = new IntersectionObserver(([e]) => root.classList.toggle("past-intro", !e.isIntersecting));
    if (title) past.observe(title);

    return () => {
      reveal.disconnect();
      window.removeEventListener("scrollend", sweep);
      spy.disconnect();
      tocSpy.disconnect();
      past.disconnect();
      root.classList.remove("past-intro");
    };
  }, [pathname]);

  return null;
}
