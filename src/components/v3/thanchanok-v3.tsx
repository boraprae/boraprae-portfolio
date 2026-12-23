"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Ground from "./ground";
import { PAGES } from "./pages";
import s from "./v3.module.css";

/* v3 — Thanchanok, page by page.
   One full-screen page per idea, snapped like a story deck. Each page has a
   tone (light, flip = navy, blue, sky) and an ASCII ground; the fixed chrome
   takes the tone of the page in the middle of the screen. A page plays its
   entrance every time it comes back on screen. */

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (fn: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
const noopSubscribe = () => () => {};

function Pixels({ at }: { at: "tr" | "bl" | "tl" | "br" }) {
  return <span className={s.pixels} data-at={at} aria-hidden="true"><i /><i /></span>;
}

export default function ThanchanokV3() {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [entered, setEntered] = useState<boolean[]>(() => PAGES.map((_, i) => i === 0));
  const [onScreen, setOnScreen] = useState<boolean[]>(() => PAGES.map((_, i) => i === 0));
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED_QUERY).matches, () => false);
  // False on the server, true once hydrated: entrances hide content only when JavaScript can show it again.
  const js = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add(s.snapHtml);
    return () => html.classList.remove(s.snapHtml);
  }, []);

  // Which page holds the middle of the screen, which have entered, which are visible at all.
  useEffect(() => {
    const els = refs.current.filter((el): el is HTMLElement => !!el);
    const index = (el: Element) => refs.current.indexOf(el as HTMLElement);
    const middle = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setCurrent(index(e.target)); });
    }, { rootMargin: "-50% 0px -50% 0px" });
    const enter = new IntersectionObserver((entries) => {
      setEntered((prev) => {
        const next = [...prev];
        entries.forEach((e) => {
          const i = index(e.target);
          if (e.intersectionRatio >= 0.35) next[i] = true;
          else if (!e.isIntersecting) next[i] = false;
        });
        return next;
      });
      setOnScreen((prev) => {
        const next = [...prev];
        entries.forEach((e) => { next[index(e.target)] = e.isIntersecting; });
        return next;
      });
    }, { threshold: [0, 0.35] });
    els.forEach((el) => { middle.observe(el); enter.observe(el); });
    return () => { middle.disconnect(); enter.disconnect(); };
  }, []);

  const goTo = useCallback((i: number) => {
    const el = refs.current[Math.max(0, Math.min(PAGES.length - 1, i))];
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }, [reduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(current + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(current - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, goTo]);

  const last = PAGES.length - 1;
  const tone = PAGES[current].tone;
  const count = String(PAGES.length).padStart(2, "0");

  return (
    <div className={s.root} data-tone={tone} data-js={js || undefined} data-motion={reduced ? "calm" : "live"}>
      <main>
        {PAGES.map((page, i) => {
          const Body = page.Body;
          return (
            <section
              key={page.id}
              id={page.id}
              ref={(el) => { refs.current[i] = el; }}
              className={s.page}
              data-tone={page.tone}
              data-in={entered[i] || undefined}
              aria-label={page.label}
            >
              <Ground kind={page.ground} live={onScreen[i]} reduced={reduced} edgesOnly={page.edgesOnly} />
              <Pixels at={i % 2 ? "tl" : "tr"} />
              <Pixels at={i % 2 ? "br" : "bl"} />
              <div className={s.inner}>
                <Body on={entered[i] || reduced} goTo={goTo} />
              </div>
            </section>
          );
        })}
      </main>

      <header className={s.top}>
        <div className={s.segments} aria-hidden="true">
          {PAGES.map((page, i) => <span key={page.id} data-done={i <= current || undefined} />)}
        </div>
        <div className={s.brandRow}>
          <a className={s.brand} href="#cover" onClick={(e) => { e.preventDefault(); goTo(0); }}>
            <span className={s.brandMark} aria-hidden="true"><i /><i /></span>
            Thanchanok
          </a>
          <span className={s.site}>thanchanok.dev / portfolio</span>
        </div>
      </header>

      <nav className={s.foot} aria-label="Pages">
        <span className={s.counter} aria-live="polite">
          <span className={s.srOnly}>Page </span>{String(current + 1).padStart(2, "0")} / {count}
          <span className={s.srOnly}>: {PAGES[current].label}</span>
        </span>
        <span className={s.footHint} aria-hidden="true">← → OR SCROLL</span>
        <div className={s.footButtons}>
          <button type="button" className={s.back} onClick={() => goTo(current - 1)} disabled={current === 0} aria-label="Previous page">
            <span aria-hidden="true">←</span>
          </button>
          {current < last
            ? <button type="button" className={s.next} onClick={() => goTo(current + 1)}>Next <span aria-hidden="true">→</span></button>
            : <button type="button" className={s.next} onClick={() => goTo(0)}>Again <span aria-hidden="true">↻</span></button>}
        </div>
      </nav>
    </div>
  );
}

