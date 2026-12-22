"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION } from "@/lib/gsap";

const ITEMS = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

export default function Nav({ name, resume }: { name: string; resume?: string }) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);

  useGSAP(() => {
    ScrollTrigger.create({
      start: () => window.innerHeight * 0.7,
      end: "max",
      onToggle: (self) => setPast(self.isActive || self.progress === 1),
    });
    gsap.matchMedia().add(MOTION, () => {
      gsap.from(root.current!.querySelectorAll("li, .nav-toggle"), {
        yPercent: -90,
        autoAlpha: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.07,
        delay: 1.1,
        clearProps: "all",
      });

      // Out of the way while reading down, back the moment you scroll up
      const slide = gsap.to(root.current, { yPercent: -101, duration: 0.45, ease: "power2.inOut", paused: true });
      ScrollTrigger.create({
        start: 160,
        end: "max",
        onUpdate: (self) => (self.direction === 1 ? slide.play() : slide.reverse()),
        onLeaveBack: () => slide.reverse(),
      });
    });
  });

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = window.matchMedia("(min-width: 901px)");
    const close = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  const go = () => {
    window.__lenis?.start(); // resuming later would cancel the jump
    setOpen(false);
  };

  return (
    <header
      ref={root}
      className={`nav ${past ? "is-past" : ""} ${open ? "is-open" : ""}`}
      onFocus={() => gsap.to(root.current, { yPercent: 0, duration: 0.2, overwrite: true })}
    >
      <a className="nav-name" href="#top" onClick={go}>
        {name}
      </a>
      <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="nav-list" onClick={() => setOpen((v) => !v)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="nav-list" aria-label="Main">
        <ul>
          {ITEMS.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={go}>
                {item.label}
              </a>
            </li>
          ))}
          {resume && (
            <li>
              <a className="nav-resume" href={resume} target="_blank" rel="noreferrer" onClick={go}>
                Résumé
              </a>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}
