"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { clamp, hold, r2, useProgress } from "./engine";
import { useEnv } from "./context";
import { Label } from "./chapters";
import { work } from "@/data/work";
import s from "./v2.module.css";

const STEPS = work.length - 1;

export default function Work() {
  const p = useProgress(3);
  const { reduced, portrait, goTo } = useEnv();
  // With reduced motion the chapter is not pinned, so the switcher picks a card directly.
  const [picked, setPicked] = useState<number | null>(null);
  const f = reduced && picked !== null ? picked : hold(p, STEPS);
  const active = Math.round(f);
  // The portrait canvas is a third as wide: the deck spreads less.
  const k = portrait ? 0.42 : 1;

  return (
    <>
      {work.map((project, j) => (
        <div key={project.id} className={s.workGlow} aria-hidden="true"
          style={{ opacity: r2(clamp(1 - Math.abs(j - f))), background: `radial-gradient(800px 600px at 72% 55%, rgba(${project.glow},.22), transparent 70%)` }} />
      ))}
      <Label className={s.chapterLabel}>{"// 03 — SELECTED WORK"}</Label>

      <div className={s.workInfo}>
        {work.map((project, j) => {
          const d = j - f;
          const o = clamp(1 - Math.abs(d) * 1.6);
          return (
            <div key={project.id} className={s.workPanel} style={{ opacity: r2(o), transform: `translateY(${r2(d * 50)}px)`, "--accent": project.accent } as CSSProperties}
              {...(o < 0.5 ? { inert: true, "aria-hidden": true as const } : {})}>
              <span className={s.workKicker}>{project.kicker}</span>
              <h3>{project.name}</h3>
              <p className={s.workSubtitle}>{project.subtitle}</p>
              <p className={s.workText}>{project.description}</p>
              {project.stack && <p className={s.workStack}>{project.stack}</p>}
              {/* TODO: real project links — every "View project" points at "#" for now. */}
              <a className={s.ghostLink} href={project.href}>View project<span className={s.srOnly}>: {project.name}</span></a>
            </div>
          );
        })}
      </div>

      <div className={s.deck}>
        {work.map((project, j) => {
          const d = j - f;
          const ad = Math.abs(d);
          const transform = d >= 0
            ? `translateX(${r2(d * 240 * k)}px) translateZ(${r2(-d * 260)}px) rotateY(${r2(-d * 22)}deg)`
            : `translateX(${r2(d * 520 * k)}px) translateZ(${r2(d * 120)}px) rotateY(${r2(-d * 30)}deg)`;
          const opacity = d >= 0 ? clamp(1 - 0.32 * ad) : clamp(1 + d * 1.4);
          return (
            <article key={project.id} className={s.card} aria-label={project.name} data-active={ad < 0.5 || undefined}
              style={{ transform, opacity: r2(opacity), zIndex: 10 - Math.round(ad * 2) }}>
              {project.shots.length === 1 ? (
                <Image src={project.shots[0].src} alt={project.shots[0].alt} fill sizes="(max-aspect-ratio: 4/5) 90vw, 560px" />
              ) : (
                <div className={s.phones} style={{ "--accent": project.accent } as CSSProperties}>
                  {project.shots.map((shot) => (
                    <div key={shot.src} className={s.phone}>
                      <Image src={shot.src} alt={shot.alt} fill sizes="160px" />
                    </div>
                  ))}
                </div>
              )}
              <div className={s.cardFoot}><b>{project.name}</b><span style={{ color: project.accent }}>{`0${j + 1}`}</span></div>
            </article>
          );
        })}
      </div>

      <div className={s.workBar}>
        <span className={s.workCount}><b>{`0${active + 1}`}</b> / 04</span>
        <div className={s.track2} aria-hidden="true"><span style={{ transform: `scaleX(${r2(f / STEPS)})` }} /></div>
        <nav className={s.workNav} aria-label="Projects">
          {work.map((project, j) => (
            <button key={project.id} type="button" aria-current={j === active ? "true" : undefined}
              onClick={() => (reduced ? setPicked(j) : goTo(3, j / STEPS))}>
              {project.short}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
