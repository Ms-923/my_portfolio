"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION } from "@/lib/gsap";
import { drawRules, riseChars, riseLines } from "@/lib/motion";

/**
 * Movement that any element can opt into from its markup:
 *   data-chars   a heading whose letters rise in turn
 *   data-lines   a paragraph whose lines rise in turn
 *   data-rule    a hairline that draws itself
 *   data-magnet  a control that leans toward the cursor
 * It also runs the reading-progress line at the top of the window.
 */
export default function PageMotion() {
  const progress = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      const splits = [...riseChars(all("[data-chars]")), ...riseLines(all("[data-lines]"))];
      drawRules(all("[data-rule]"));

      gsap.fromTo(
        progress.current,
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } }
      );
      ScrollTrigger.sort();
      return () => splits.forEach((s) => s.revert());
    });

    mm.add(`${MOTION} and (hover: hover) and (pointer: fine)`, () => {
      const undo = all("[data-magnet]").map((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
        const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.22);
          y((e.clientY - r.top - r.height / 2) * 0.32);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
      return () => undo.forEach((fn) => fn());
    });
  });

  return <div className="progress" ref={progress} aria-hidden="true" />;
}
