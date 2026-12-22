"use client";

import { useRef } from "react";
import LitText from "@/components/LitText";
import { gsap, SplitText, useGSAP, MOTION } from "@/lib/gsap";
import { SETTLE } from "@/lib/motion";
import type { PortfolioData } from "@/types/portfolio";

export default function Hero({ data }: { data: PortfolioData }) {
  const root = useRef<HTMLElement>(null);
  const [first, last] = data.name.split(" ");

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.matchMedia().add(MOTION, () => {
        // Headline and buttons arrive once the letters have risen
        const headline = SplitText.create(q(".hero-side > p"), { type: "lines", mask: "lines", linesClass: "line" });
        gsap
          .timeline({ delay: 1.25, defaults: { ease: SETTLE, duration: 1.3 } })
          .set(q(".hero-side"), { autoAlpha: 1 })
          .from(headline.lines, { yPercent: 112, stagger: 0.1 })
          .from(q(".hero-actions > *"), { clipPath: "inset(0 100% 0 0)", stagger: 0.12, duration: 1.1, ease: "expo.inOut" }, 0.15)
          .add(() => headline.revert());

        // The next section slides over the first screen, which sinks back a little
        gsap.to(q(".hero-text"), {
          yPercent: -14,
          ease: "none",
          scrollTrigger: { trigger: q(".hero"), start: "top top", end: "bottom top", scrub: true },
        });

        // The light crosses the statement as you read
        const words = SplitText.create(q(".statement"), { type: "words" });
        gsap.fromTo(
          words.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: { trigger: q(".statement"), start: "top 80%", end: "bottom 50%", scrub: 0.4 },
          }
        );
        return () => {
          headline.revert();
          words.revert();
        };
      });
    },
    { scope: root }
  );

  return (
    <section id="top" className="top" ref={root}>
      <div className="hero">
        <LitText target=".hero-name" base={[0.085, 0.031, 0.047]} glow={[0.36, 0.092, 0.148]} rest={{ x: 0.4, y: 0.24 }} />
        <div className="hero-text">
          <h1 className="hero-name">
            <span>{first}</span> <span>{last}</span>
          </h1>
          <div className="hero-side">
            <p>{data.headline}</p>
            <div className="hero-actions">
              <a className="btn" href="#projects" data-magnet>
                See projects
              </a>
              {data.resume && (
                <a className="btn btn-quiet" href={data.resume} download data-magnet>
                  Download résumé
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="intro">
        <div className="wrap">
          <h2 className="sr-only">About</h2>
          <p className="statement">{data.statement}</p>
          <dl className="facts">
            {data.facts.map((f) => (
              <div key={f.label} className="rule" data-rule>
                <dt data-lines>{f.label}</dt>
                <dd data-lines>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
