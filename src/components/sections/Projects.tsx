"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, MOTION } from "@/lib/gsap";
import type { Project } from "@/types/portfolio";

/** Each project fills the screen. The next one slides over it like a card. */
export default function Projects({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const panels = gsap.utils.toArray<HTMLElement>(".panel", root.current);
      gsap.matchMedia().add(MOTION, () => {
        // A panel taller than the window sticks by its bottom edge, so nothing is ever cut off
        const stick = () =>
          panels.forEach((p) => p.style.setProperty("--stick", `${Math.min(0, window.innerHeight - p.offsetHeight)}px`));
        stick();
        ScrollTrigger.addEventListener("refreshInit", stick);

        const splits = panels.map((panel, i) => {
          const inner = panel.querySelector(".panel-in");
          const title = panel.querySelector("h3")!;
          const split = SplitText.create(title, { type: "words" });

          // The words of the title drift in from opposite sides and meet
          split.words.forEach((word, w) =>
            gsap.fromTo(
              word,
              { x: () => (w % 2 ? 1 : -1) * window.innerWidth * 0.3, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                ease: "power2.out",
                scrollTrigger: { trigger: panel, start: "top 85%", end: "top 12%", scrub: 0.6, invalidateOnRefresh: true },
              }
            )
          );

          // Covered by the next panel: it falls back into the dark
          const next = panels[i + 1];
          if (next) {
            gsap
              .timeline({ scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true } })
              .to(inner, { scale: 0.9, yPercent: -4, ease: "none" }, 0)
              .to(panel, { "--shade": 0.72, ease: "none" }, 0);
          }
          return split;
        });

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", stick);
          splits.forEach((s) => s.revert());
          panels.forEach((p) => p.style.removeProperty("--stick"));
        };
      });
    },
    { scope: root }
  );

  return (
    <section id="projects" className="projects" ref={root}>
      <div className="projects-head wrap">
        <h2 className="h-section" data-chars>
          Projects
        </h2>
      </div>
      {projects.map((p) => (
        <article className="panel" key={p.title}>
          <div className="panel-in wrap">
            <h3>{p.title}</h3>
            <div className="panel-info">
              <p className="panel-lead" data-lines>
                {p.description}
              </p>
              <div>
                <ul>
                  {p.highlights.map((h) => (
                    <li key={h} data-lines>
                      {h}
                    </li>
                  ))}
                </ul>
                <dl>
                  <div className="rule" data-rule>
                    <dt>Built with</dt>
                    <dd>{p.tech.join(", ")}</dd>
                  </div>
                  {p.link && (
                    <div className="rule" data-rule>
                      <dt>Website</dt>
                      <dd>
                        <a href={p.link} target="_blank" rel="noreferrer">
                          {new URL(p.link).hostname}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
