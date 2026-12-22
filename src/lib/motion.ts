"use client";

import { gsap, SplitText } from "@/lib/gsap";

/**
 * The site's shared movements. Everything is heavy and precise: long
 * settling, no bounce. Rules draw first, then text rises from behind them.
 */
export const SETTLE = "expo.out";

/** Lines rise from behind an invisible edge. Splits again if the layout changes. */
export function riseLines(targets: Element[], vars: { start?: string; stagger?: number } = {}) {
  return targets.map((el) =>
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "line",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 112,
          duration: 1.25,
          ease: SETTLE,
          stagger: vars.stagger ?? 0.09,
          scrollTrigger: { trigger: el, start: vars.start ?? "top 88%", once: true },
        }),
    })
  );
}

/** Letters rise one after another. For short headings. */
export function riseChars(targets: Element[], start = "top 86%") {
  return targets.map((el) =>
    SplitText.create(el, {
      type: "words, chars",
      mask: "words",
      wordsClass: "line",
      onSplit: (self) =>
        gsap.from(self.chars, {
          yPercent: 115,
          rotation: 7,
          transformOrigin: "0% 100%",
          duration: 1.3,
          ease: SETTLE,
          stagger: 0.032,
          scrollTrigger: { trigger: el, start, once: true },
        }),
    })
  );
}

/** Hairlines draw from the left. The line itself is ::before in globals.css */
export function drawRules(targets: Element[]) {
  targets.forEach((el) =>
    gsap.fromTo(
      el,
      { "--rule": 0 },
      { "--rule": 1, duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 96%", once: true } }
    )
  );
}
