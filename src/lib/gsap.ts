"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  // Mobile browsers resize the viewport when the address bar hides. Without
  // this every pinned section would jump at that moment.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 901px)";
export const PHONE = "(max-width: 900px)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
