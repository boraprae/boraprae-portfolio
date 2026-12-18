"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  CHAPTERS, LANDSCAPE, PORTRAIT, PORTRAIT_QUERY, REDUCED_QUERY,
  store, useCurrent, useProgress, useTotal, useVisible,
} from "./engine";
import { V2Context, type V2Env } from "./context";
import { Boot, Closer, DesktopChapter, Formula, Hello, Hood, Process, ThePromise } from "./chapters";
import Work from "./work";
import Stack from "./stack";
import s from "./v2.module.css";

const TOUR_SECONDS = 60;

type Tone = "aurora" | "deep" | "light" | "night";
const STAGES: { tone: Tone; grid: boolean; label: string; body: () => ReactNode }[] = [
  { tone: "aurora", grid: true, label: "Boot", body: () => <Boot /> },
  { tone: "aurora", grid: true, label: "The formula", body: () => <Formula /> },
  { tone: "deep", grid: false, label: "How I work", body: () => <Process /> },
  { tone: "deep", grid: true, label: "Selected work", body: () => <Work /> },
  { tone: "deep", grid: true, label: "Stack, counted", body: () => <Stack /> },
  { tone: "aurora", grid: true, label: "Under the hood", body: () => <Hood /> },
  { tone: "light", grid: true, label: "The promise", body: () => <ThePromise /> },
  { tone: "night", grid: false, label: "Come closer", body: () => <Closer /> },
  { tone: "night", grid: false, label: "Thanchanok OS", body: () => <DesktopChapter /> },
  { tone: "aurora", grid: true, label: "Say hello", body: () => <Hello /> },
];

function Track({ i, children }: { i: number; children: ReactNode }) {
  const visible = useVisible(i);
  const stage = STAGES[i];
  return (
    <section
      ref={(el) => { store.tracks[i] = el; }}
      className={s.track}
      aria-label={stage.label}
      data-tone={stage.tone}
      style={{ "--len": CHAPTERS[i].length } as CSSProperties}
      inert={!visible}
      aria-hidden={visible ? undefined : true}
    >
      <div className={s.stage} data-grid={stage.grid || undefined}>
        <div className={s.canvas}>{children}</div>
      </div>
    </section>
  );
}

function Chrome({ playing, reduced, onToggle }: { playing: boolean; reduced: boolean; onToggle: () => void }) {
  const cur = useCurrent();
  const p = useProgress(cur);
  const total = useTotal();
  const light = "light" in CHAPTERS[cur] && CHAPTERS[cur].light;
  const n = String(cur + 1);
  return (
    <div className={s.chrome} data-light={light || undefined}>
      <div className={s.frame} aria-hidden="true" />
      <div className={s.progress} aria-hidden="true"><span style={{ transform: `scaleX(${total})` }} /></div>
      <div className={s.topbar}>
        <span className={s.topName}>THANCHANOK<span className={s.topRole}> — DEVELOPER PORTFOLIO</span></span>
        <span className={s.topPlus} aria-hidden="true">+</span>
        <span>{`CH.${n.padStart(2, "0")} · ${CHAPTERS[cur].name.toUpperCase()}`}</span>
      </div>
      <div className={s.bottomLeft}>
        {!reduced && (
          <button type="button" className={s.play} onClick={onToggle} aria-label={playing ? "Pause the tour" : "Play the scroll tour"} aria-pressed={playing}>
            {playing
              ? <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M9.5 5.5v13M14.5 5.5v13" /></svg>
              : <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M8 5.4l10.5 6.6L8 18.6z" /></svg>}
          </button>
        )}
        <span aria-hidden="true">{n.padStart(3, "0")}</span><span className={s.dim} aria-hidden="true">/ 010</span>
        {!reduced && <span className={s.hint}>{playing ? "AUTO-SCROLLING · SCROLL TO TAKE OVER" : "PRESS PLAY OR SCROLL"}</span>}
      </div>
      <div className={s.bottomRight} aria-hidden="true">p = {p.toFixed(3)}</div>
    </div>
  );
}

export default function ThanchanokV2() {
  const rootRef = useRef<HTMLDivElement>(null);
  const tourRef = useRef(0);
  const [reduced, setReduced] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  const stopTour = useCallback(() => {
    if (tourRef.current) cancelAnimationFrame(tourRef.current);
    tourRef.current = 0;
    setPlaying(false);
  }, []);

  const startTour = useCallback(() => {
    if (store.reduced) return;
    const max = store.docMax;
    if (window.scrollY >= max - 4) window.scrollTo(0, 0);
    const speed = max / TOUR_SECONDS;
    let y = window.scrollY;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      y = Math.min(max, y + speed * dt);
      window.scrollTo(0, y);
      if (y >= max) { tourRef.current = 0; setPlaying(false); return; }
      tourRef.current = requestAnimationFrame(step);
    };
    setPlaying(true);
    tourRef.current = requestAnimationFrame(step);
  }, []);

  // Media queries: reduced motion and the portrait canvas.
  useEffect(() => {
    const rq = window.matchMedia(REDUCED_QUERY);
    const pq = window.matchMedia(PORTRAIT_QUERY);
    const sync = () => {
      store.reduced = rq.matches;
      store.portrait = pq.matches;
      setReduced(rq.matches);
      setPortrait(pq.matches);
      if (rq.matches) stopTour();
    };
    sync();
    rq.addEventListener("change", sync);
    pq.addEventListener("change", sync);
    return () => { rq.removeEventListener("change", sync); pq.removeEventListener("change", sync); };
  }, [stopTour]);

  // Measure tracks and fit the canvas whenever the layout can change.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fit = () => {
      const stage = root.querySelector<HTMLElement>(`.${s.stage}`);
      const box = portrait ? PORTRAIT : LANDSCAPE;
      const w = root.clientWidth || window.innerWidth;
      const h = stage?.clientHeight || window.innerHeight;
      root.style.setProperty("--v2-scale", Math.min(w / box.w, h / box.h).toFixed(4));
      store.measure();
    };
    fit();
    setReady(true);
    window.addEventListener("resize", fit);
    window.addEventListener("load", fit);
    return () => { window.removeEventListener("resize", fit); window.removeEventListener("load", fit); };
  }, [portrait, reduced]);

  // Native scroll, read once per frame.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; store.update(); });
    };
    const interrupt = () => { if (tourRef.current) stopTour(); };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) interrupt();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("touchstart", interrupt, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("keydown", onKey);
    };
  }, [stopTour]);

  useEffect(() => () => { if (tourRef.current) cancelAnimationFrame(tourRef.current); }, []);

  const env = useMemo<V2Env>(() => ({
    reduced,
    portrait,
    goTo: (i, frac = 0) => {
      stopTour();
      window.scrollTo({ top: store.targetFor(i, frac), behavior: store.reduced ? "auto" : "smooth" });
    },
  }), [reduced, portrait, stopTour]);

  return (
    <V2Context.Provider value={env}>
      <div ref={rootRef} className={s.root} data-mode={reduced ? "static" : "live"} data-ready={ready || undefined}>
        <main>
          {STAGES.map((stage, i) => <Track key={stage.label} i={i}>{stage.body()}</Track>)}
        </main>
        <Chrome playing={playing} reduced={reduced} onToggle={() => (tourRef.current ? stopTour() : startTour())} />
      </div>
    </V2Context.Provider>
  );
}
