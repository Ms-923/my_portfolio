"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, MOTION } from "@/lib/gsap";

/**
 * Raised lettering, lit by one lamp in real time. Used for the name on the
 * first screen and for the closing line.
 *
 * The real heading does the layout. Each letter is read from where the browser
 * placed it and turned into a distance field: a map of how far every point is
 * from the edge of a letter. The shader uses it three ways: to draw the
 * letters, to polish their edges, and to trace their shadows on the wall.
 *
 * Because it is built from the heading itself, changing the words, the font or
 * the screen size needs no new assets. Without WebGL 2, or with reduced
 * motion, the plain heading is shown.
 */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uField;  // distance to the nearest letter edge, css px, positive inside
uniform vec2 uSize;        // canvas, css px
uniform float uDpr;
uniform vec4 uRect;        // where the field sits: x, y, w, h
uniform vec3 uLamp;        // css px; z is its distance from the wall
uniform float uPower;
uniform float uEdge;       // width of the polished edge
uniform float uRise;       // how far the letters stand off the wall
uniform vec3 uBase, uGlow; // wall in the dark, and what the lamp adds
uniform float uSoft;       // 1 melts the light into the page at the bottom edge
out vec4 o;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float field(vec2 p){
  vec2 u = (p - uRect.xy) / uRect.zw;
  vec2 c = clamp(u, .002, .998);
  return texture(uField, c).r - length((u - c) * uRect.zw);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec3 toLamp = vec3(uLamp.xy - p, uLamp.z);
  float reach = max(uSize.x * .5, uSize.y * .62);
  float d2 = dot(toLamp.xy, toLamp.xy) / (reach * reach);
  float pool = 1. / (1. + 3.4 * d2);
  pool *= mix(1., smoothstep(uSize.y, uSize.y * .55, p.y), uSoft);

  // Wall, with the soft shadow each letter throws away from the lamp
  vec2 away = toLamp.xy * min(1., reach * .8 / max(length(toLamp.xy), 1.)); // a far lamp must not smear
  float travel = uRise / uLamp.z;
  float open = 1.;
  float d = field(p);
  float far = length(away) * travel + uRise + 4.;
  if (d > -far) for (int i = 1; i <= 20; i++) { // most of the wall is out of reach: skip it
    float t = float(i) / 20.;
    float blur = 1.5 + uRise * .75 * t;
    open = min(open, smoothstep(blur, -blur, field(p + away * travel * t)) * (1. - .55 * t) + .55 * t);
  }
  vec3 wall = uBase + uGlow * pool * uPower;
  wall *= mix(1., mix(.3, 1., open), uPower);

  // Letters: a flat ivory face with a fine polished edge
  float cover = clamp(d * uDpr + .5, 0., 1.);
  vec3 col = wall;
  if (cover > 0.) {
    vec2 g = vec2(field(p + vec2(1., 0.)) - field(p - vec2(1., 0.)), field(p + vec2(0., 1.)) - field(p - vec2(0., 1.)));
    g /= max(length(g), .001);
    float edge = 1. - smoothstep(0., uEdge, d);
    vec3 n = normalize(vec3(-g * edge * 1.1, 1.));
    vec3 l = normalize(vec3(toLamp.xy, uLamp.z * 1.4));
    float lit = max(0., dot(n, l));
    float glow = 1. / (1. + 1.15 * d2);
    vec3 ivory = vec3(.985, .955, .935);
    vec3 face = mix(vec3(.60, .505, .50), ivory, glow);       // dims toward the wall's own colour
    float turn = (lit - max(0., l.z)) * edge;                 // edges facing the lamp brighten, others fall off
    vec3 letter = face * (1. + turn * .62) - vec3(.02, .09, .075) * edge * max(0., -turn) * 2.;
    col = mix(wall, min(letter, 1.), cover * smoothstep(0., .7, uPower));
  }
  col += (hash(gl_FragCoord.xy) - .5) / 150.; // stops dark gradients from banding
  o = vec4(col, 1.);
}`;

function program(gl: WebGL2RenderingContext) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "shader");
  return prog;
}

/** Exact Euclidean distance transform, one row or column at a time (Felzenszwalb and Huttenlocher) */
function transform(grid: Float32Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float32Array(n);
  const z = new Float32Array(n + 1);
  const v = new Uint16Array(n);
  const pass = (start: number, step: number, len: number) => {
    for (let q = 0; q < len; q++) f[q] = grid[start + q * step];
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 1; q < len; q++) {
      let s = 0;
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k];
      grid[start + q * step] = f[r] + (q - r) * (q - r);
    }
  };
  for (let x = 0; x < w; x++) pass(x, w, h);
  for (let y = 0; y < h; y++) pass(y * w, 1, w);
}

interface Field {
  data: Float32Array;
  tw: number;
  th: number;
  rect: [number, number, number, number];
}

/** Draws the heading's letters exactly where the browser put them, then measures distances */
function buildField(title: HTMLElement, host: HTMLElement): Field {
  const box = host.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(title);
  const area = range.getBoundingClientRect(); // the letters themselves, not the block they sit in
  const css = getComputedStyle(title);
  const size = parseFloat(css.fontSize);
  const pad = size * 0.12;
  const rect: Field["rect"] = [area.left - box.left - pad, area.top - box.top - pad, area.width + pad * 2, area.height + pad * 2];

  const scale = Math.min(1.5, 1500 / rect[2]);
  const tw = Math.round(rect[2] * scale);
  const th = Math.round(rect[3] * scale);
  const c = document.createElement("canvas");
  c.width = tw;
  c.height = th;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(scale, scale);
  ctx.translate(-rect[0] - box.left, -rect[1] - box.top);
  ctx.font = `${css.fontWeight} expanded ${size}px ${css.fontFamily}`;
  const ascent = ctx.measureText("M").fontBoundingBoxAscent;

  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      ctx.fillText(node.data[i], r.left, r.top + ascent);
    }
  }

  const px = ctx.getImageData(0, 0, tw, th).data;
  const outer = new Float32Array(tw * th);
  const inner = new Float32Array(tw * th);
  for (let i = 0; i < outer.length; i++) {
    const a = px[i * 4 + 3] / 255;
    outer[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2;
    inner[i] = a === 1 ? 1e20 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  transform(outer, tw, th);
  transform(inner, tw, th);
  let deepest = 0;
  for (let i = 0; i < outer.length; i++) {
    const d = (Math.sqrt(inner[i]) - Math.sqrt(outer[i])) / scale;
    if (d > deepest) deepest = d;
    outer[i] = d;
  }
  if (deepest < 1) throw new Error("The heading could not be drawn");
  return { data: outer, tw, th, rect };
}

interface LitTextProps {
  /** Selector of the heading, inside the same parent as the canvas */
  target: string;
  /** Wall colours, 0 to 1 */
  base: [number, number, number];
  glow: [number, number, number];
  /** Where the lamp settles, as shares of the parent */
  rest: { x: number; y: number };
  /** Wait until it is scrolled into view, and blend into the page below */
  inPage?: boolean;
}

export default function LitText({ target, base, glow, rest, inPage = false }: LitTextProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const host = el.parentElement!;
    const title = host.querySelector<HTMLElement>(target)!;
    const plain = () => host.classList.add("is-plain");
    if (!window.matchMedia(MOTION).matches) return plain();
    let alive = true;
    let stop = () => {};

    (async () => {
      await document.fonts.ready;
      if (!alive) return;
      const gl = el.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
      if (!gl) return plain();

      const prog = program(gl);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      const u = (name: string) => gl.getUniformLocation(prog, name);
      const loc = {
        size: u("uSize"),
        dpr: u("uDpr"),
        rect: u("uRect"),
        lamp: u("uLamp"),
        power: u("uPower"),
        edge: u("uEdge"),
        rise: u("uRise"),
      };
      gl.uniform3f(u("uBase"), ...base);
      gl.uniform3f(u("uGlow"), ...glow);
      gl.uniform1f(u("uSoft"), inPage ? 1 : 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);

      // The lamp, as shares of the hero, so it survives a resize
      const lamp = { x: 0.05, y: -0.1, power: 0, dim: 1, drop: 0, rise: 0 };
      let size = 0;
      let W = 0;
      let H = 0;
      const touchScreen = !window.matchMedia("(hover: hover)").matches;
      let dirty = true;
      let visible = !inPage;
      const touch = () => (dirty = true);

      const resize = () => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (w === W && h === H) return;
        W = w;
        H = h;
        const dpr = Math.min(window.devicePixelRatio || 1, inPage ? 1.5 : 2);
        el.width = Math.round(W * dpr);
        el.height = Math.round(H * dpr);
        gl.viewport(0, 0, el.width, el.height);
        gl.uniform2f(loc.size, W, H);
        gl.uniform1f(loc.dpr, el.height / H);

        const f = buildField(title, host);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, f.tw, f.th, 0, gl.RED, gl.FLOAT, f.data);
        gl.uniform4f(loc.rect, ...f.rect);
        size = parseFloat(getComputedStyle(title).fontSize);
        gl.uniform1f(loc.edge, Math.max(1.3, size * 0.0115));
        dirty = true;
      };

      const draw = () => {
        if (!dirty || !visible) return;
        dirty = false;
        gl.uniform3f(loc.lamp, lamp.x * W, (lamp.y + lamp.drop) * H, 90 + Math.min(W, 1500) * 0.1);
        gl.uniform1f(loc.rise, size * 0.105 * lamp.rise);
        gl.uniform1f(loc.power, lamp.power * lamp.dim);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      resize();
      draw();
      el.classList.add("is-lit");
      host.classList.add("has-light");

      // The lamp warms up as it swings over, and the letters rise out of the wall
      const intro = gsap
        .timeline({
          onUpdate: touch,
          scrollTrigger: inPage ? { trigger: host, start: "top 80%", once: true } : undefined,
        })
        .to(lamp, { power: 1, duration: 1.8, ease: "power2.inOut" }, 0)
        .to(lamp, { ...rest, duration: 2.6, ease: "power3.inOut" }, 0)
        .to(lamp, { rise: 1, duration: 2, ease: "power3.inOut" }, 0.7);
      let sway: gsap.core.Tween | undefined;
      // No cursor to follow on a phone, so the lamp hangs and drifts
      if (touchScreen) {
        intro.add(() => {
          sway = gsap.to(lamp, { x: 0.74, y: rest.y + 0.06, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: touch });
        });
      }

      const toX = gsap.quickTo(lamp, "x", { duration: 0.9, ease: "power3", onUpdate: touch });
      const toY = gsap.quickTo(lamp, "y", { duration: 0.9, ease: "power3", onUpdate: touch });
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch" || intro.progress() < 1) return;
        const box = host.getBoundingClientRect();
        toX((e.clientX - box.left) / box.width);
        toY((e.clientY - box.top) / box.height);
      };
      const leave = (e: PointerEvent) => {
        if (e.pointerType === "touch" || intro.progress() < 1) return;
        toX(rest.x);
        toY(rest.y);
      };
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);

      // On the first screen, scrolling lowers the lamp and turns it down
      const scroll = ScrollTrigger.create({
        trigger: host,
        start: inPage ? "top bottom" : "top top",
        end: "bottom top",
        onUpdate: (self) => {
          if (inPage) return;
          lamp.dim = 1 - 0.75 * self.progress;
          lamp.drop = self.progress * 0.75;
          dirty = true;
        },
        onToggle: (self) => {
          visible = self.isActive || (!inPage && self.progress === 0);
          if (visible) sway?.resume();
          else sway?.pause();
        },
      });

      let timer = 0;
      const watch = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = window.setTimeout(resize, 120);
      });
      watch.observe(host);
      gsap.ticker.add(draw);

      stop = () => {
        gsap.ticker.remove(draw);
        intro.scrollTrigger?.kill();
        intro.kill();
        sway?.kill();
        scroll.kill();
        watch.disconnect();
        clearTimeout(timer);
        host.removeEventListener("pointermove", move);
        host.removeEventListener("pointerleave", leave);
      };
      if (!alive) stop();
    })().catch(() => {
      host.classList.remove("has-light");
      el.classList.remove("is-lit");
      plain();
    });

    return () => {
      alive = false;
      stop();
    };
    // Runs once: the props are fixed where the component is used
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvas} className="lit-canvas" aria-hidden="true" />;
}
