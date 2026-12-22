"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, MOTION } from "@/lib/gsap";
import type { SkillGroup } from "@/types/portfolio";

const REST = 300;
const PEAK = 780;

/**
 * Mona Sans is a variable font, so weight can move like anything else. Letters
 * arrive heavy and settle light; after that they thicken around the cursor.
 */
export default function Skills({ skills }: { skills: SkillGroup[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MOTION, hover: "(hover: hover) and (pointer: fine)" }, (ctx) => {
        if (!ctx.conditions?.motion) return;
        const rows = q<HTMLElement>(".skills > div");
        const splits = q<HTMLElement>(".skills li").map((li) => SplitText.create(li, { type: "words, chars" }));
        const chars = splits.flatMap((s) => s.chars as HTMLElement[]);

        // Every letter keeps the width it has at rest, so nothing shifts as weight changes
        const size = parseFloat(getComputedStyle(chars[0]).fontSize);
        const widths = chars.map((c) => c.getBoundingClientRect().width);
        chars.forEach((c, i) => {
          c.style.width = `${widths[i] / size}em`;
          c.style.textAlign = "center";
          c.style.whiteSpace = "nowrap";
        });

        let ready = false;
        rows.forEach((row, i) =>
          gsap.fromTo(
            row.querySelectorAll("li > div > div"),
            { fontWeight: 900, opacity: 0, x: 26 },
            {
              fontWeight: REST,
              opacity: 1,
              x: 0,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.022,
              scrollTrigger: { trigger: row, start: "top 88%", once: true },
              onComplete: () => {
                if (i === rows.length - 1) ready = true;
              },
            }
          )
        );
        if (!ctx.conditions.hover) return () => splits.forEach((s) => s.revert());

        const list = q<HTMLElement>(".skills")[0];
        const weight = chars.map(() => REST);
        const pointer = { x: 0, y: 0, on: false };
        let centres: { x: number; y: number }[] = [];
        let reach = 0;
        const measure = () => {
          const box = list.getBoundingClientRect();
          reach = size * 3.4;
          centres = chars.map((c) => {
            const r = c.getBoundingClientRect();
            return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
          });
        };
        const enter = () => {
          measure();
          pointer.on = true;
        };
        const move = (e: PointerEvent) => {
          const box = list.getBoundingClientRect();
          pointer.x = e.clientX - box.left;
          pointer.y = e.clientY - box.top;
        };
        const leave = () => (pointer.on = false);
        const tick = () => {
          if (!ready) return;
          for (let i = 0; i < chars.length; i++) {
            let goal = REST;
            if (pointer.on && centres[i]) {
              const d = Math.hypot(centres[i].x - pointer.x, (centres[i].y - pointer.y) * 1.5) / reach;
              if (d < 1) goal = REST + (PEAK - REST) * (1 - d) ** 1.6;
            }
            if (Math.abs(goal - weight[i]) < 1) continue;
            weight[i] += (goal - weight[i]) * 0.16;
            chars[i].style.fontWeight = String(Math.round(weight[i]));
          }
        };
        list.addEventListener("pointerenter", enter);
        list.addEventListener("pointermove", move);
        list.addEventListener("pointerleave", leave);
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          list.removeEventListener("pointerenter", enter);
          list.removeEventListener("pointermove", move);
          list.removeEventListener("pointerleave", leave);
          splits.forEach((s) => s.revert());
        };
      });
    },
    { scope: root }
  );

  return (
    <section id="skills" className="block" ref={root}>
      <div className="wrap">
        <h2 className="h-section" data-chars>
          Skills
        </h2>
        <dl className="skills">
          {skills.map((g) => (
            <div key={g.label} className="rule" data-rule>
              <dt data-lines>{g.label}</dt>
              <dd>
                <ul>
                  {g.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
