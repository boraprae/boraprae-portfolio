"use client";

import { useEffect, useRef } from "react";
import s from "./v3.module.css";

export type GroundKind = "rain" | "dots" | "bands" | "rings" | "arcs";

/* A page's ground: a field of ASCII glyphs, dense at the edges and clear in
   the middle where the copy sits. Drawn on a canvas in the page's text colour;
   it moves at a slow 12 fps, and only while its page is on screen. */

const RAMP = " .:-=+*#%@";
const CELL_W = 12;
const CELL_H = 18;
const FPS = 12;

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Deterministic 0–1 noise per column, so every visit draws the same rain. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function intensity(kind: GroundKind, u: number, v: number, col: number, row: number, t: number, aspect: number, edgesOnly: boolean) {
  const mx = edgesOnly ? 0 : clamp((Math.abs(u - 0.5) * 2 - 0.5) / 0.4);
  const my = clamp((Math.abs(v - 0.5) * 2 - 0.62) / 0.3);
  const mask = Math.max(mx, my);
  if (mask <= 0) return 0;
  switch (kind) {
    case "rain": {
      if (hash(col) > 0.55) return 0;
      const speed = 0.06 + 0.16 * hash(col + 0.5);
      const len = 0.16 + 0.26 * hash(col + 0.25);
      const head = (t * speed + hash(col + 0.75)) % 1;
      const dist = (head - v + 1) % 1;
      return dist < len ? (1 - dist / len) * mask : 0;
    }
    case "dots": {
      if ((col + row) % 2) return 0;
      return (0.5 + 0.5 * Math.sin(u * 7 * aspect + v * 5 - t * 0.8)) * mask * 0.9;
    }
    case "bands": {
      const b = 0.5 + 0.5 * Math.sin(v * Math.PI * 7 - t * 0.5);
      return b > 0.55 ? ((b - 0.55) / 0.45) * mask : 0;
    }
    case "rings": {
      const d = Math.hypot((u - 0.86) * aspect, v - 0.14);
      return Math.pow(0.5 + 0.5 * Math.sin(d * 26 - t * 1.2), 3) * mask;
    }
    case "arcs": {
      const d = Math.hypot((u - 0.04) * aspect, v - 1.04);
      return Math.pow(0.5 + 0.5 * Math.sin(d * 15 - t * 0.7), 4) * mask;
    }
  }
}

/** edgesOnly keeps the glyphs to the top and bottom bands, for pages whose copy runs to the side. */
export default function Ground({ kind, live, reduced, edgesOnly = false }: { kind: GroundKind; live: boolean; reduced: boolean; edgesOnly?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let w = 0;
    let h = 0;
    let color = "#000";
    let font = "monospace";

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cs = getComputedStyle(canvas);
      color = cs.color;
      font = `500 12px ${cs.fontFamily}`;
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textBaseline = "top";
      const cols = Math.ceil(w / CELL_W);
      const rows = Math.ceil(h / CELL_H);
      const aspect = w / Math.max(1, h);
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols;
        for (let r = 0; r < rows; r++) {
          const k = intensity(kind, u, (r + 0.5) / rows, c, r, t, aspect, edgesOnly);
          if (k < 0.08) continue;
          ctx.globalAlpha = 0.08 + 0.24 * k;
          ctx.fillText(RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(k * (RAMP.length - 1)))], c * CELL_W, r * CELL_H);
        }
      }
      ctx.globalAlpha = 1;
    };

    size();
    draw(0);
    if (!live || reduced) {
      const onResize = () => { size(); draw(0); };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    let raf = 0;
    let last = 0;
    const start = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / FPS) return;
      last = now;
      draw((now - start) / 1000);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [kind, live, reduced, edgesOnly]);

  return <canvas ref={ref} className={s.ground} aria-hidden="true" />;
}
