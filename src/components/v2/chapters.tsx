"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { easeInOut, easeOut, hold, r2, range, clamp, useProgress } from "./engine";
import { useEnv } from "./context";
import { ThanchanokDesktop } from "@/components/portfolio-desktop";
import { CONTACT } from "@/data/work";
import s from "./v2.module.css";

const pose = (opacity: number, transform?: string): CSSProperties => ({ opacity: r2(opacity), transform });
const rise = (k: number, pct = 110) => `translateY(${r2((1 - k) * pct)}%)`;

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={`${s.label} ${className ?? ""}`}>{children}</span>;
}

/** Hidden panels in a crossfade leave the tab order and the accessibility tree. */
const quiet = (opacity: number) => (opacity < 0.5 ? { inert: true, "aria-hidden": true as const } : {});

/* ── 0 · Boot ──────────────────────────────────────────────────────────── */

const BOOT_LINES: [string, "cmd" | "ok" | "ready", number, number][] = [
  ["$ npm run thanchanok", "cmd", -1, 0],
  ["✔ resolving curiosity ............ done", "ok", 0.04, 0.14],
  ["✔ compiling interfaces ........... done", "ok", 0.12, 0.22],
  ["✔ linking design + code .......... done", "ok", 0.2, 0.3],
  ["→ ready. say hello to", "ready", 0.28, 0.34],
];
const GLYPHS = "<>/{}[]#$%&*+=?01ABCDEFGHJKLMNPQRSTUVWXYZ";
const NAME = "THANCHANOK";

export function Boot() {
  const p = useProgress(0);
  const sub = easeOut(range(p, 0.72, 0.9));
  const tick = Math.floor(p * 90);
  return (
    <>
      <div className={s.bootPrompt}><span className={s.liveDot} aria-hidden="true" />thanchanok.dev — ~/portfolio</div>
      <div className={s.bootTerm} aria-hidden="true">
        {BOOT_LINES.map(([text, tone, a, b]) => {
          const k = range(p, a, b);
          const n = Math.floor(text.length * k);
          return <div key={text} data-tone={tone} style={{ opacity: k > 0 ? 1 : 0 }}>{text.slice(0, n)}{k > 0 && k < 1 ? "▌" : ""}</div>;
        })}
      </div>
      <h1 className={s.bootName}>
        <span className={s.srOnly}>Thanchanok</span>
        {NAME.split("").map((ch, i) => {
          const k = range(p, 0.36 + 0.035 * i, 0.46 + 0.035 * i);
          const state = k >= 1 ? "set" : p < 0.33 + 0.02 * i ? "idle" : "scramble";
          const glyph = state === "scramble" ? GLYPHS[(i * 7 + tick * 13 + i * tick) % GLYPHS.length] : ch;
          return <span key={i} aria-hidden="true" data-state={state}>{glyph}</span>;
        })}
      </h1>
      <div className={s.bootSub} style={pose(sub, `translateY(${r2(24 * (1 - sub))}px)`)}>
        <div>
          <p className={s.bootLine}>Your one-stop builder, <em>end to end.</em></p>
          <p className={s.bootRole}>FRONTEND DEVELOPER → FULL-STACK · FROM BUSINESS PROBLEM TO DEPLOYED AI</p>
        </div>
        {/* TODO: point at the teaser's permanent home once /v1 is retired. */}
        <a className={s.bootTeaser} href="/v1#teaser">
          <span className={s.bootThumb}>
            <Image src="/images/v2/teaser-still.jpg" alt="" fill sizes="200px" />
            <span className={s.playBadge} aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><path d="M8 5.4l10.5 6.6L8 18.6z" /></svg></span>
          </span>
          <span className={s.bootThumbLabel}>THE TEASER<br />0:45 · REMOTION</span>
          <span className={s.srOnly}> — watch the teaser film</span>
        </a>
      </div>
      <div className={s.bootHint} aria-hidden="true" style={{ opacity: r2(1 - range(p, 0, 0.08)) }}>SCROLL TO RUN ↓</div>
    </>
  );
}

/* ── 1 · The formula ───────────────────────────────────────────────────── */

const TERMS = [
  { n: "01 · DESIGN", glyph: "Aa", word: "design", note: "how it looks" },
  { n: "02 · CODE", glyph: "</>", word: "code", note: "how it works" },
  { n: "03 · CURIOSITY", glyph: "?", word: "curiosity", note: "why it gets better" },
];

export function Formula() {
  const p = useProgress(1);
  const eq = easeOut(range(p, 0.55, 0.68));
  return (
    <>
      <div className={s.formulaHead} style={{ opacity: r2(range(p, 0, 0.12)) }}>
        <Label>{"// 01 — THE FORMULA"}</Label>
        <span className={s.formulaCode}>const me = design + code + curiosity;</span>
      </div>
      <div className={s.formulaRow}>
        {TERMS.map((term, j) => {
          const k = easeOut(range(p, 0.08 + 0.14 * j, 0.3 + 0.14 * j));
          const op = easeOut(range(p, 0.2 + 0.14 * j, 0.32 + 0.14 * j));
          return (
            <FormulaPart key={term.word} plus={j < 2 ? op : undefined}>
              <div className={s.formulaCard} style={pose(k, `translateY(${r2((1 - k) * 120)}px) rotate(${r2((1 - k) * (j - 1) * 10)}deg) scale(${(0.85 + 0.15 * k).toFixed(3)})`)}>
                <span className={s.formulaN}>{term.n}</span>
                <span className={s.formulaGlyph} aria-hidden="true">{term.glyph}</span>
                <span className={s.formulaWord}><b>{term.word}</b><span>{term.note}</span></span>
              </div>
            </FormulaPart>
          );
        })}
      </div>
      <div className={s.formulaResult}>
        <span className={s.formulaEq} aria-hidden="true" style={pose(eq, `scale(${r2(0.4 + 0.6 * eq)})`)}>=</span>
        <h2>
          <span className={s.mask}><span style={{ transform: rise(easeOut(range(p, 0.62, 0.8))) }}>an interface that</span></span>{" "}
          <span className={s.mask}><em style={{ transform: rise(easeOut(range(p, 0.7, 0.88))) }}>feels human.</em></span>
        </h2>
        <p style={{ opacity: r2(range(p, 0.85, 1)) }}>A frontend developer with a curious mind and a soft spot for pixel art, retro design, and thoughtful digital experiences.</p>
      </div>
    </>
  );
}

function FormulaPart({ children, plus }: { children: ReactNode; plus?: number }) {
  return (
    <>
      {children}
      {plus !== undefined && <span className={s.formulaPlus} aria-hidden="true" style={pose(plus, `scale(${r2(0.3 + 0.7 * plus)}) rotate(${r2((1 - plus) * 180)}deg)`)}>+</span>}
    </>
  );
}

/* ── 2 · How I work ────────────────────────────────────────────────────── */

const STEPS = [
  { face: "?", name: "Understand", accent: "& discover", text: "Start with the person, the problem, and the questions worth asking. Give the idea a clear direction." },
  { face: "∿", name: "Explore", accent: "& experiment", text: "Sketch the possibilities. Try an interaction. Find the detail that makes something feel right." },
  { face: "</>", name: "Build", accent: "& connect", text: "Bring the pieces together with thoughtful components, responsive layouts, and maintainable code." },
  { face: "✓", name: "Refine", accent: "& care", text: "Use it. Check the edges. Listen, learn, and keep making the experience a little better." },
];

export function Process() {
  const p = useProgress(2);
  const f = hold(p, 3);
  return (
    <>
      <div className={s.processGlow} aria-hidden="true" />
      <Label className={s.chapterLabel}>{"// 02 — HOW I WORK"}</Label>
      <span className={s.processLede}>The path is rarely a straight line.</span>
      <div className={s.cubeView} aria-hidden="true">
        <div className={s.cube} style={{ transform: `rotateX(-14deg) rotateY(${r2(-90 * f + 18)}deg)` }}>
          {STEPS.map((step, j) => (
            <div key={step.name} className={s.cubeFace} data-face={j} data-tone={j % 2 ? "dark" : "bright"}>
              <span className={s.cubeN}>{`0${j + 1} / 04`}</span>
              <span className={s.cubeGlyph}>{step.face}</span>
              <span className={s.cubeName}>{step.name}</span>
            </div>
          ))}
          <div className={s.cubeFace} data-face="top"><span className={s.cubeTop}>PROCESS.TS</span></div>
        </div>
      </div>
      <div className={s.processBars} aria-hidden="true">
        {STEPS.map((step, j) => <span key={step.name}><span style={{ transform: `scaleX(${r2(clamp(f - j + 1))})` }} /></span>)}
      </div>
      <div className={s.processPanels}>
        {STEPS.map((step, j) => {
          const d = j - f;
          const o = 1 - Math.min(1, Math.abs(d) * 1.6);
          return (
            <div key={step.name} className={s.processPanel} style={pose(o, `translateY(${r2(d * 40)}px)`)} {...quiet(o)}>
              <span className={s.label}>{`STEP 0${j + 1}`}</span>
              <h3>{step.name}<br /><em>{step.accent}</em></h3>
              <p>{step.text}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ── 5 · Under the hood ────────────────────────────────────────────────── */

const LAYERS = [
  { name: "INTERFACE", title: "The part you see.", tools: "React · Next.js · TypeScript · Tailwind", text: "Thoughtful foundations for the things you see and use — components, layout and accessibility that hold up." },
  { name: "MOTION", title: "The part you feel.", tools: "Three.js · scroll storytelling · Remotion", text: "A little motion that makes an interface feel alive — from scroll stories to a teaser film rendered in code." },
  { name: "SERVICES", title: "The part behind the screen.", tools: "NestJS · REST APIs", text: "Growing toward full-stack: the endpoints and logic that the interface talks to." },
  { name: "DATA", title: "The part that remembers.", tools: "Supabase · PostgreSQL", text: "Schemas, auth and storage that keep a product honest — like Life Quest’s owner-only data." },
];

export function Hood() {
  const p = useProgress(5);
  const ex = easeInOut(range(p, 0, 0.28));
  const fs = hold(range(p, 0.3, 1), 3);
  return (
    <>
      <div className={s.hoodGlow} aria-hidden="true" />
      <Label className={s.chapterLabel}>{"// 05 — UNDER THE HOOD"}</Label>
      <h2 className={s.hoodTitle} style={{ opacity: r2(range(p, 0, 0.15)) }}>How I build, <em>layer by layer.</em></h2>
      <div className={s.hoodPanels}>
        {LAYERS.map((layer, j) => {
          const d = j - fs;
          const o = clamp(1 - Math.abs(d) * 1.6) * (p < 0.3 && j > 0 ? 0 : 1);
          return (
            <div key={layer.name} className={s.hoodPanel} style={pose(o, `translateY(${r2(d * 40)}px)`)} {...quiet(o)}>
              <span className={s.label}>{`LAYER 0${j + 1} · ${layer.name}`}</span>
              <h3>{layer.title}</h3>
              <p className={s.hoodTools}>{layer.tools}</p>
              <p>{layer.text}</p>
            </div>
          );
        })}
      </div>
      <div className={s.plateView} aria-hidden="true">
        <div className={s.plateRig} style={{ transform: `rotateX(58deg) rotateZ(${r2(-40 + 10 * ex)}deg)` }}>
          {LAYERS.map((layer, j) => {
            const act = clamp(1 - Math.abs(j - fs) * 1.6) * ex;
            return (
              <div key={layer.name} className={s.plate} data-on={act > 0.5 || undefined} style={{ transform: `translateZ(${r2((3 - j) * (14 + 84 * ex) + 26 * act)}px)` }}>
                <span className={s.plateName}>{layer.name}</span>
                <span className={s.plateN}>{`0${j + 1}`}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* ── 6 · The promise (light) ───────────────────────────────────────────── */

const MARQUEE = "REACT · NEXT.JS · TYPESCRIPT · TAILWIND · THREE.JS · REMOTION · NESTJS · SUPABASE · POSTGRESQL · ";

export function ThePromise() {
  const p = useProgress(6);
  const hl = easeOut(range(p, 0.45, 0.7));
  return (
    <>
      <Label className={s.chapterLabel}>{"// 06 — THE PROMISE"}</Label>
      <h2 className={s.promiseTitle}>
        <span className={s.maskBlock}><span style={{ transform: rise(easeOut(range(p, 0, 0.3))) }}>Your one-stop</span></span>
        <span className={s.maskBlock}>
          <span style={{ transform: rise(easeOut(range(p, 0.1, 0.4))) }}>
            builder, end to{" "}
            <span className={s.highlight}>
              <span className={s.highlightInk} aria-hidden="true" style={{ transform: `scaleX(${r2(hl)})` }} />
              end.
            </span>
          </span>
        </span>
      </h2>
      <p className={s.promiseSub} style={{ opacity: r2(range(p, 0.5, 0.7)) }}>From business problem to deployed AI.</p>
      <div className={s.marquee} aria-hidden="true">
        <span style={{ transform: `translateX(${r2(-p * 900)}px)` }}>{MARQUEE.repeat(3)}</span>
      </div>
    </>
  );
}

/* ── 7 · Come closer ───────────────────────────────────────────────────── */

export function Closer() {
  const p = useProgress(7);
  const { goTo } = useEnv();
  const intro = range(p, 0.08, 0.3);
  return (
    <>
      <div className={s.closerGlow} aria-hidden="true" style={{ opacity: r2(1 - range(p, 0.3, 0.6)) }} />
      <div className={s.closerIntro} style={pose(1 - intro, `translateY(${r2(-80 * intro)}px)`)} {...quiet(1 - intro)}>
        <Label>{"// 07 — A FEW THINGS BEHIND THE SCREEN"}</Label>
        <h2>Come a little <em>closer.</em></h2>
        <button type="button" className={s.ghostButton} onClick={() => goTo(8, 1)}>Skip to my desktop ↗</button>
      </div>
      <div className={s.crt} style={{ transform: `scale(${Math.pow(9, easeInOut(range(p, 0.28, 1))).toFixed(3)})` }}>
        <Image src="/images/editorial/crt-aurora.png" alt="Black retro computer displaying a quiet aurora landscape" width={1254} height={1254} sizes="(max-aspect-ratio: 4/5) 600px, 1000px" />
      </div>
      <div className={s.scanlines} aria-hidden="true" style={{ opacity: r2(range(p, 0.5, 0.8) * (1 - range(p, 0.9, 1))) }} />
      <div className={s.fill} aria-hidden="true" style={{ opacity: r2(range(p, 0.84, 1)) }}>
        <Image src="/images/editorial/aurora-wallpaper.jpg" alt="" fill sizes="100vw" />
      </div>
    </>
  );
}

/* ── 8 · Thanchanok OS ─────────────────────────────────────────────────── */

export function DesktopChapter() {
  const p = useProgress(8);
  const km = easeOut(range(p, 0.05, 0.35));
  return (
    <>
      <div className={s.fill} aria-hidden="true"><Image src="/images/editorial/aurora-wallpaper.jpg" alt="" fill sizes="100vw" /></div>
      <div className={s.fill} aria-hidden="true" style={{ opacity: r2(0.5 + 0.5 * range(p, 0, 0.3)), background: "linear-gradient(180deg, rgba(4,7,17,.7), rgba(4,7,17,.88))" }} />
      <div className={s.desktopHead} style={pose(km, `translateY(${r2(30 * (1 - km))}px)`)}>
        <Label>{"// 08 — THANCHANOK OS · CLICK A FILE"}</Label>
        <h2>A curious mind.<br /><em>A few open windows.</em></h2>
      </div>
      <ThanchanokDesktop progress={p} />
    </>
  );
}

/* ── 9 · Say hello ─────────────────────────────────────────────────────── */

export function Hello() {
  const p = useProgress(9);
  return (
    <>
      <Label className={s.chapterLabel}>{"// 09 — THE NEXT CHAPTER"}</Label>
      <h2 className={s.helloTitle}>
        <span className={s.maskBlock}><span style={{ transform: rise(easeOut(range(p, 0, 0.25))) }}>Good things start</span></span>
        <span className={s.maskBlock}><em style={{ transform: rise(easeOut(range(p, 0.08, 0.33))) }}>with a little hello.</em></span>
      </h2>
      <div className={s.helloCta} style={{ opacity: r2(range(p, 0.25, 0.45)) }}>
        <a className={s.mailButton} href={`mailto:${CONTACT.email}`}>{CONTACT.email} <span aria-hidden="true">↗</span></a>
        <span className={s.handle}>{CONTACT.handle}</span>
      </div>
      <footer className={s.helloFooter} style={{ opacity: r2(range(p, 0.3, 0.5)) }}>
        <span>© THANCHANOK — BUILT WITH CURIOSITY</span>
        <span>REACT · NEXT.JS · TYPESCRIPT · THREE.JS</span>
      </footer>
    </>
  );
}
