"use client";

import { useEffect, useRef } from "react";

/**
 * A whole number that counts up from 0 when its block scrolls in (components/motion.tsx removes .pending).
 * Only this component changes the text, and only after React has hydrated it: text changed earlier no
 * longer matches the server HTML, and React then rebuilds the whole page.
 */
export function CountUp({ value, className }: { value: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const block = el?.closest(".pending");
    if (!el || !block || !/^\d+$/.test(value)) return;
    const target = Number(value);
    let frame = 0;
    const watch = new MutationObserver(() => {
      if (block.classList.contains("pending")) return;
      watch.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1100);
        // easeOutCubic: fast start, gentle landing on the real number.
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    watch.observe(block, { attributes: true, attributeFilter: ["class"] });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
