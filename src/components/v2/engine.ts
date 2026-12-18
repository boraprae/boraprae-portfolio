"use client";

import { useSyncExternalStore } from "react";

/* ── Maths ─────────────────────────────────────────────────────────────── */

export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
/** 0→1 as p goes a→b. */
export const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** Entrances. */
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Moves. */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Round to 2 decimals so style strings stay short and stable. */
export const r2 = (x: number) => Math.round(x * 100) / 100;

/**
 * Step through n+1 items (0…n) as p goes 0→1, pausing on each for reading.
 * Inside every step: hold for the first 0.2, move 0.2→0.8, hold the last 0.2.
 */
export function hold(p: number, n: number) {
  const t = clamp(p) * n;
  const floor = Math.min(n, Math.floor(t));
  if (floor >= n) return n;
  return floor + easeInOut(clamp((t - floor - 0.2) / 0.6));
}

/* ── Chapters ──────────────────────────────────────────────────────────── */

export const CHAPTERS = [
  { name: "boot", length: 2.2 },
  { name: "the formula", length: 2.4 },
  { name: "how i work", length: 3.2 },
  { name: "selected work", length: 4.6 },
  { name: "stack, counted", length: 2.8 },
  { name: "under the hood", length: 3.4 },
  { name: "the promise", length: 2.2, light: true },
  { name: "come closer", length: 3.0 },
  { name: "thanchanok os", length: 1.6 },
  { name: "say hello", length: 2.2 },
] as const;

export const CHAPTER_COUNT = CHAPTERS.length;

/**
 * With reduced motion every chapter is drawn once, unpinned, in the pose the
 * design canvas uses for its static storyboard.
 */
export const STATIC_POSE = [1, 1, 0, 0, 1, 0.32, 1, 0, 1, 1];

/* ── Layout ────────────────────────────────────────────────────────────── */

export const LANDSCAPE = { w: 1440, h: 900 };
export const PORTRAIT = { w: 430, h: 900 };
export const PORTRAIT_QUERY = "(max-aspect-ratio: 4/5)";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/* ── Scroll store ──────────────────────────────────────────────────────── */

type Listener = () => void;

class ScrollStore {
  tracks: (HTMLElement | null)[] = [];
  tops: number[] = new Array(CHAPTER_COUNT).fill(0);
  heights: number[] = new Array(CHAPTER_COUNT).fill(0);
  stageH = 900;
  vh = 900;
  docMax = 1;
  reduced = false;
  portrait = false;

  progress: number[] = new Array(CHAPTER_COUNT).fill(0);
  visible: boolean[] = CHAPTERS.map((_, i) => i === 0);
  current = 0;
  total = 0;
  version = 0;

  private listeners = new Set<Listener>();

  subscribe = (fn: Listener) => {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  };

  measure() {
    if (typeof window === "undefined") return;
    const y = window.scrollY;
    this.vh = window.innerHeight;
    this.tracks.forEach((el, i) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      this.tops[i] = rect.top + y;
      this.heights[i] = rect.height;
      const stage = el.firstElementChild as HTMLElement | null;
      if (stage) this.stageH = stage.clientHeight || this.vh;
    });
    this.docMax = Math.max(1, document.documentElement.scrollHeight - this.vh);
    this.update();
  }

  update() {
    if (typeof window === "undefined") return;
    const y = window.scrollY;
    const vh = this.vh;
    let current = 0;
    for (let i = 0; i < CHAPTER_COUNT; i++) {
      const top = this.tops[i];
      const h = this.heights[i];
      const run = h - this.stageH;
      const p = this.reduced ? STATIC_POSE[i] : run > 1 ? clamp((y - top) / run) : y >= top ? 1 : 0;
      this.progress[i] = Math.round(p * 10000) / 10000;
      this.visible[i] = y + vh > top + 1 && y < top + h - 1;
      if (y >= top - vh * 0.5) current = i;
    }
    this.current = current;
    this.total = Math.round(clamp(y / this.docMax) * 10000) / 10000;
    this.version++;
    this.listeners.forEach((fn) => fn());
  }

  /** Scroll position where chapter i reaches progress frac. */
  targetFor(i: number, frac = 0) {
    return this.tops[i] + clamp(frac) * Math.max(0, this.heights[i] - this.stageH);
  }
}

export const store = new ScrollStore();

const serverZero = () => 0;

/** Progress 0→1 of one chapter. Re-renders only when that number changes. */
export function useProgress(i: number) {
  return useSyncExternalStore(store.subscribe, () => store.progress[i], serverZero);
}

export function useVisible(i: number) {
  return useSyncExternalStore(store.subscribe, () => store.visible[i], () => i === 0);
}

export function useCurrent() {
  return useSyncExternalStore(store.subscribe, () => store.current, serverZero);
}

export function useTotal() {
  return useSyncExternalStore(store.subscribe, () => store.total, serverZero);
}

/** Smooth-scroll to a chapter position (instant with reduced motion). */
export function scrollToChapter(i: number, frac = 0) {
  window.scrollTo({ top: store.targetFor(i, frac), behavior: store.reduced ? "auto" : "smooth" });
}
