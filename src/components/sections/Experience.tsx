"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP, MOTION, DESKTOP, PHONE } from "@/lib/gsap";
import { countMonths, dateToIndex, formatLength, formatMonth, formatPeriod, toIndex } from "@/lib/months";
import type { Role } from "@/types/portfolio";

/**
 * Newest first, with each role's place in time drawn beside it. Scrolling
 * sweeps a date line from the first job to today: bars grow behind it, months
 * count up, and its label says how many teams he was on at that moment. On a
 * phone, where the list is taller than the screen, each role plays by itself.
 */
export default function Experience({ roles, builtAt }: { roles: Role[]; builtAt: number }) {
  const root = useRef<HTMLElement>(null);
  // Starts from the build month so the server and first client render agree
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(dateToIndex(new Date())), []);

  const start = Math.min(...roles.map((r) => toIndex(r.start)));
  const span = now + 1 - start;
  const share = (months: number) => `${(months / span) * 100}%`;
  const years = Array.from({ length: Math.floor(now / 12) - Math.floor(start / 12) }, (_, i) => Math.floor(start / 12) + 1 + i);
  const bars = roles.map((r) => {
    const from = toIndex(r.start) - start;
    return { from, to: from + countMonths(r, now) };
  });

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const fills = q<HTMLElement>(".bar b");
      const lengths = q<HTMLElement>(".length");
      const rows = q<HTMLElement>(".roles li");
      const mm = gsap.matchMedia();

      /** Draws one role up to a share of its length, months included */
      const grow = (i: number, done: number) => {
        const { from, to } = bars[i];
        fills[i].style.transform = `scaleX(${done})`;
        lengths[i].textContent = formatLength(Math.max(1, Math.ceil(done * (to - from))));
      };
      const reset = () => {
        fills.forEach((f) => f.style.removeProperty("transform"));
        rows.forEach((r) => r.classList.remove("is-ahead"));
        roles.forEach((r, i) => (lengths[i].textContent = formatLength(countMonths(r, now))));
      };

      mm.add(`${MOTION} and ${DESKTOP}`, () => {
        const chart = q<HTMLElement>(".chart")[0];
        const sweep = q<HTMLElement>(".sweep")[0];
        const month = q<HTMLElement>(".sweep-month")[0];
        const teams = q<HTMLElement>(".sweep-teams")[0];
        const clock = { t: 0 };

        const render = () => {
          const { t } = clock;
          bars.forEach(({ from, to }, i) => {
            grow(i, gsap.utils.clamp(0, 1, (t - from) / (to - from)));
            rows[i].classList.toggle("is-ahead", t <= from);
          });
          sweep.style.left = `${(t / span) * 100}%`;
          const at = Math.min(span - 1, Math.floor(t));
          // Two roles in one organisation are still one team
          const active = new Set(roles.filter((_, i) => at >= bars[i].from && at < bars[i].to).map((r) => r.organisation)).size;
          month.textContent = t >= span ? "Today" : formatMonth(start + at);
          teams.textContent = active === 0 ? "between teams" : active === 1 ? "1 team" : `${active} teams`;
          sweep.classList.toggle("is-flipped", t / span > 0.72);
        };

        gsap.to(clock, {
          t: span,
          ease: "none",
          onUpdate: render,
          scrollTrigger: {
            trigger: q(".roles"),
            start: "top 74%",
            end: "bottom 97%", // done while the newest role is still on screen
            scrub: 0.5,
            onRefresh: () => chart.style.setProperty("--chart", `${chart.offsetHeight}px`),
          },
        });
        render();
        return reset;
      });

      // A phone shows two or three roles at a time, so each one plays as it arrives
      mm.add(`${MOTION} and ${PHONE}`, () => {
        rows.forEach((row, i) => {
          const role = { done: 0 };
          grow(i, 0);
          gsap.to(role, {
            done: 1,
            duration: 1.5,
            ease: "expo.inOut",
            onUpdate: () => grow(i, role.done),
            scrollTrigger: { trigger: row, start: "top 84%", once: true },
          });
        });
        return reset;
      });
    },
    { scope: root, dependencies: [now], revertOnUpdate: true }
  );

  return (
    <section id="experience" className="block" ref={root}>
      <div className="wrap">
        <div className="block-head">
          <h2 className="h-section" data-chars>
            Experience
          </h2>
          <p className="lead" data-lines>
            Six teams since November 2024, five of them at the same time in mid-2026.
          </p>
        </div>

        <div className="chart">
          <div className="years" aria-hidden="true">
            <div>
              {years.map((y) => (
                <span key={y} style={{ left: share(y * 12 - start) }}>
                  {y}
                </span>
              ))}
              <div className="sweep">
                <p>
                  <b className="sweep-month">{formatMonth(start)}</b> <span className="sweep-teams">1 team</span>
                </p>
              </div>
            </div>
          </div>

          <ol className="roles">
            {roles.map((r, i) => (
              <li key={r.title + r.organisation} className={`rule ${r.end ? "" : "is-now"}`} data-rule>
                <div className="role">
                  <h3 data-lines>{r.title}</h3>
                  <p data-lines>{r.organisation}</p>
                </div>
                <div className="bar" aria-hidden="true">
                  {years.map((y) => (
                    <i key={y} style={{ left: share(y * 12 - start) }} />
                  ))}
                  <b style={{ left: share(bars[i].from), width: share(bars[i].to - bars[i].from) } as CSSProperties} />
                </div>
                <div className="when">
                  <p>{formatPeriod(r)}</p>
                  <p className="length">{formatLength(countMonths(r, now))}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
