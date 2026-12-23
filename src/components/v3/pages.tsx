"use client";

import Image from "next/image";
import { useEffect, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import type { GroundKind } from "./ground";
import { CONTACT, work, type WorkProject } from "@/data/work";
import { STACK_SOURCE, STACK_TOTAL_REPOS, stack, stackLevel } from "@/data/stack";
import s from "./v3.module.css";

export type Tone = "light" | "flip" | "blue" | "sky";
export type PageBodyProps = { on: boolean; goTo: (i: number) => void };
export type Page = { id: string; label: string; tone: Tone; ground: GroundKind; edgesOnly?: boolean; Body: ComponentType<PageBodyProps> };

/* ── helpers ───────────────────────────────────────────────────────────── */

/** Entrance order inside a page: d(0) comes first, each step ~90 ms later. */
const d = (n: number) => ({ "--d": n } as CSSProperties);

function Eyebrow({ children, n = 0 }: { children: ReactNode; n?: number }) {
  return <p className={`${s.eyebrow} ${s.rv}`} style={d(n)}>{children}</p>;
}

/** Counts 0 → target each time the page enters. Starts at the target, so the number is right without JavaScript. */
function useCount(target: number, on: boolean) {
  const [n, setN] = useState(target);
  useEffect(() => {
    if (!on) return;
    // n starts at the target and every run ends on it, so a still screen just keeps it.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1100);
      setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, target]);
  return n;
}

function Count({ to, on }: { to: number; on: boolean }) {
  const n = useCount(to, on);
  return <><span aria-hidden="true">{n}</span><span className={s.srOnly}>{to}</span></>;
}

const tools = stack.flatMap((c) => c.tools.map((t) => ({ ...t, cat: c.name })));
const TOOL_COUNT = tools.length;
const byRepos = [...tools].sort((a, b) => b.repos - a.repos);
const TOP = byRepos[0];
const TOP_FRIENDS = byRepos.filter((t) => t.cat === TOP.cat && t !== TOP).slice(0, 4);
const TOP_OTHERS = byRepos.filter((t) => t.cat !== TOP.cat).slice(0, 4);

/* ── 01 · Cover ────────────────────────────────────────────────────────── */

function Cover() {
  return (
    <div className={s.center}>
      <Eyebrow>DEVELOPER PORTFOLIO</Eyebrow>
      <p className={`${s.monoLine} ${s.rv}`} style={d(1)}>REACT + NEXT.JS + TYPESCRIPT<br />+ THREE.JS + FLUTTER</p>
      <h1 className={s.coverTitle}>
        <span className={s.rv} style={d(2)}>Thanchanok</span>
        <em className={s.rv} style={d(3)}>.dev</em>
      </h1>
      <p className={`${s.lede} ${s.rv}`} style={d(4)}>
        Your one-stop builder, <b>end to end.</b><br />
        Frontend developer growing toward full-stack — from business problem to deployed AI.
      </p>
      <div className={`${s.pillRow} ${s.rv}`} style={d(5)}>
        <span className={s.pill}>{STACK_TOTAL_REPOS} repos · {work.length} projects · one curious mind</span>
        {/* TODO: point at the teaser's permanent home once /v1 is retired. */}
        <a className={s.pillLink} href="/v1#teaser"><span aria-hidden="true">▶</span> Watch the teaser · 0:45</a>
      </div>
    </div>
  );
}

/* ── 02 · The formula ──────────────────────────────────────────────────── */

const TERMS = [
  { glyph: "Aa", word: "design", note: "how it looks" },
  { glyph: "</>", word: "code", note: "how it works" },
  { glyph: "?", word: "curiosity", note: "why it gets better" },
];

function Formula() {
  return (
    <div className={s.center}>
      <Eyebrow>THE FORMULA</Eyebrow>
      <div className={`${s.term} ${s.rv}`} style={d(1)}>
        <div className={s.termBar}><i /><i /><i /><span>me.ts</span></div>
        <code className={s.termCode}><span>$</span> const me = design + code + curiosity;</code>
      </div>
      <div className={s.terms}>
        {TERMS.map((term, j) => (
          <div key={term.word} className={s.termWrap}>
            <div className={`${s.termTile} ${s.rv}`} style={d(2 + j)} data-n={j}>
              <span className={s.termGlyph} aria-hidden="true">{term.glyph}</span>
              <b>{term.word}</b>
              <span>{term.note}</span>
            </div>
            {j < TERMS.length - 1 && <span className={`${s.plus} ${s.rv}`} style={d(2.5 + j)} aria-hidden="true">+</span>}
          </div>
        ))}
      </div>
      <h2 className={`${s.title} ${s.rv}`} style={d(6)}><span aria-hidden="true" className={s.eq}>= </span>an interface that <em>feels human.</em></h2>
      <p className={`${s.lede} ${s.rv}`} style={d(7)}>A frontend developer with a curious mind and a soft spot for pixel art, retro design, and thoughtful digital experiences.</p>
    </div>
  );
}

/* ── 03 · Repos, counted ───────────────────────────────────────────────── */

function Repos({ on }: PageBodyProps) {
  return (
    <div className={s.center}>
      <Eyebrow>STACK, COUNTED</Eyebrow>
      <h2 className={`${s.title} ${s.rv}`} style={d(1)}>I counted <em>my own repos.</em></h2>
      <p className={`${s.mega} ${s.rv}`} style={d(2)}><Count to={STACK_TOTAL_REPOS} on={on} /></p>
      <p className={`${s.unit} ${s.rv}`} style={d(3)}>repos</p>
      <p className={`${s.lede} ${s.rv}`} style={d(4)}>
        that I wrote code in — <b>{TOOL_COUNT}</b> tools across <b>{stack.length}</b> drawers.<br />
        One curious stack.
      </p>
      <p className={`${s.pill} ${s.rv}`} style={d(5)}>{STACK_SOURCE.toLowerCase()}</p>
    </div>
  );
}

/* ── 04 · Most used ────────────────────────────────────────────────────── */

function MostUsed({ on }: PageBodyProps) {
  return (
    <div className={s.center}>
      <Eyebrow>MOST USED</Eyebrow>
      <h2 className={`${s.title} ${s.rv}`} style={d(1)}><em>{TOP.name}</em> keeps coming back.</h2>
      <div className={s.bento}>
        <div className={`${s.tile} ${s.tileWide} ${s.rv}`} style={d(2)} data-look="panel">
          <div>
            <span className={s.tileLabel}>{TOP.cat.toLowerCase()} · #1</span>
            <span className={s.tileNum}><Count to={TOP.repos} on={on} /><small>repos</small></span>
            <span className={s.tileName}>{TOP.name}</span>
          </div>
          <ul className={s.bubbles} aria-label={`Also in ${TOP.cat.toLowerCase()}`}>
            {TOP_FRIENDS.map((t, j) => (
              <li key={t.name} className={s.rv} style={d(3 + j * 0.6)}>{t.name} · {t.repos}</li>
            ))}
          </ul>
        </div>
        {TOP_OTHERS.map((t, j) => (
          <div key={t.name} className={`${s.tile} ${s.rv}`} style={d(4 + j)} data-look={["accent", "pale", "ink", "panel"][j]}>
            <span className={s.tileLabel}>{t.cat.toLowerCase()}</span>
            <span className={s.tileNum}><Count to={t.repos} on={on} /><small>repos</small></span>
            <span className={s.tileName}>{t.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── 05 · The whole stack ──────────────────────────────────────────────── */

function WholeStack() {
  const [picked, setPicked] = useState<string | null>(null);
  const tool = picked ? tools.find((t) => t.name === picked) : undefined;
  return (
    <div className={s.wide}>
      <Eyebrow>THE WHOLE STACK</Eyebrow>
      <h2 className={`${s.title} ${s.rv}`} style={d(1)}>{TOOL_COUNT} tools in <em>{stack.length} drawers.</em></h2>
      <p className={`${s.metaLine} ${s.rv}`} style={d(2)} aria-live="polite">
        {tool ? `${tool.name} — in ${tool.repos} of ${STACK_TOTAL_REPOS} repos` : "Tap a tool · the number is how many repos use it"}
      </p>
      <div className={s.drawers}>
        {stack.map((cat, i) => (
          <div key={cat.name} className={`${s.drawer} ${s.rv}`} style={d(3 + i * 0.5)}>
            <span className={s.drawerName}>{cat.name}</span>
            <ul className={s.chips}>
              {cat.tools.map((t) => {
                const sel = picked === t.name;
                return (
                  <li key={t.name}>
                    <button type="button" className={s.chip} data-level={stackLevel(t.repos)} aria-pressed={sel}
                      aria-label={`${t.name}, used in ${t.repos} of ${STACK_TOTAL_REPOS} repos`}
                      onClick={() => setPicked(sel ? null : t.name)}>
                      {t.name}<span className={s.chipCount}>{t.repos}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── 06 · How I work ───────────────────────────────────────────────────── */

const STEPS = [
  { face: "?", name: "Understand", accent: "& discover", text: "Start with the person, the problem, and the questions worth asking. Give the idea a clear direction." },
  { face: "∿", name: "Explore", accent: "& experiment", text: "Sketch the possibilities. Try an interaction. Find the detail that makes something feel right." },
  { face: "</>", name: "Build", accent: "& connect", text: "Bring the pieces together with thoughtful components, responsive layouts, and maintainable code." },
  { face: "✓", name: "Refine", accent: "& care", text: "Use it. Check the edges. Listen, learn, and keep making the experience a little better." },
];

function Process() {
  return (
    <div className={s.center}>
      <Eyebrow>HOW I WORK</Eyebrow>
      <h2 className={`${s.title} ${s.rv}`} style={d(1)}>The path is rarely <em>a straight line.</em></h2>
      <ol className={s.steps}>
        {STEPS.map((step, j) => (
          <li key={step.name} className={`${s.step} ${s.rv}`} style={d(2 + j)} data-look={["pale", "ink", "panel", "accent"][j]}>
            <span className={s.stepTop}><span>{`0${j + 1} / 04`}</span><span className={s.stepGlyph} aria-hidden="true">{step.face}</span></span>
            <h3>{step.name} <em>{step.accent}</em></h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── 07–10 · Selected work ─────────────────────────────────────────────── */

function workPage(project: WorkProject, j: number): ComponentType<PageBodyProps> {
  function WorkBody() {
    const phones = project.shots.length > 1;
    return (
      <div className={s.workGrid}>
        <div className={s.workText}>
          <Eyebrow>{`SELECTED WORK · 0${j + 1} / 0${work.length}`}</Eyebrow>
          <p className={`${s.kicker} ${s.rv}`} style={d(1)}><span className={s.swatch} style={{ background: project.accent }} aria-hidden="true" />{project.kicker}</p>
          <h2 className={`${s.workName} ${s.rv}`} style={d(2)}>{project.name}</h2>
          <p className={`${s.workSub} ${s.rv}`} style={d(3)}>{project.subtitle}</p>
          <p className={`${s.lede} ${s.left} ${s.rv}`} style={d(4)}>{project.description}</p>
          {project.stack && (
            <ul className={`${s.pillRow} ${s.left} ${s.rv}`} style={d(5)} aria-label="Built with">
              {project.stack.split(" · ").map((t) => <li key={t} className={s.pill}>{t}</li>)}
            </ul>
          )}
          {/* TODO: a "View project" link once the project has a real URL (data/work.ts href is "#"). */}
        </div>
        <figure className={`${s.window} ${s.rv}`} style={d(3)} data-phones={phones || undefined}>
          <div className={s.termBar}><i /><i /><i /><span>{project.id}</span></div>
          {phones ? (
            <div className={s.phones}>
              {project.shots.map((shot) => (
                <div key={shot.src} className={s.phone}>
                  <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-aspect-ratio: 4/5) 40vw, 220px" />
                </div>
              ))}
            </div>
          ) : (
            <Image className={s.shot} src={project.shots[0].src} alt={project.shots[0].alt} width={project.shots[0].width} height={project.shots[0].height} sizes="(max-aspect-ratio: 4/5) 92vw, 680px" />
          )}
        </figure>
      </div>
    );
  }
  WorkBody.displayName = `Work_${project.id}`;
  return WorkBody;
}

/* ── 11 · Under the hood ───────────────────────────────────────────────── */

const LAYERS = [
  { name: "INTERFACE", title: "The part you see.", tools: ["React", "Next.js", "TypeScript", "Tailwind"], text: "Components, layout and accessibility that hold up." },
  { name: "MOTION", title: "The part you feel.", tools: ["Three.js", "Scroll stories", "Remotion"], text: "A little motion that makes an interface feel alive." },
  { name: "SERVICES", title: "The part behind the screen.", tools: ["NestJS", "REST APIs"], text: "Growing toward full-stack: the endpoints the interface talks to." },
  { name: "DATA", title: "The part that remembers.", tools: ["Supabase", "PostgreSQL"], text: "Schemas, auth and storage that keep a product honest." },
];

function Layers() {
  return (
    <div className={s.center}>
      <Eyebrow>UNDER THE HOOD</Eyebrow>
      <h2 className={`${s.title} ${s.rv}`} style={d(1)}>How I build, <em>layer by layer.</em></h2>
      <ol className={s.layers}>
        {LAYERS.map((layer, j) => (
          <li key={layer.name} className={`${s.layer} ${s.rv}`} style={{ ...d(2 + j), "--i": j } as CSSProperties} data-look={["panel", "accent", "ink", "pale"][j]}>
            <span className={s.layerN}>{`LAYER 0${j + 1}`}<b>{layer.name}</b></span>
            <span className={s.layerBody}><b>{layer.title}</b>{layer.text}</span>
            <span className={s.layerTools}>{layer.tools.map((t) => <i key={t}>{t}</i>)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── 12 · The promise ──────────────────────────────────────────────────── */

function ThePromise({ goTo }: PageBodyProps) {
  return (
    <div className={s.center}>
      <Eyebrow>THE PROMISE</Eyebrow>
      <div className={`${s.chat} ${s.rv}`} style={d(1)}>
        <div className={s.chatHead}>
          <span className={s.avatar} aria-hidden="true">T</span>
          <span><b>Thanchanok</b><small>online</small></span>
        </div>
        <div className={s.chatBody}>
          <p className={`${s.bubble} ${s.rv}`} data-from="them" style={d(3)}>Can one person build the whole thing?</p>
          <p className={`${s.bubble} ${s.rv}`} data-from="me" style={d(6)}>Your one-stop builder, end to end.</p>
          <p className={`${s.bubble} ${s.rv}`} data-from="me" style={d(8)}>From business problem to deployed AI.</p>
        </div>
        <div className={s.chatInput}>
          <span>Sounds good. Let’s talk.</span>
          <button type="button" className={s.send} onClick={() => goTo(PAGES.length - 1)} aria-label="Go to say hello">
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── 13 · More rooms ───────────────────────────────────────────────────── */

const ROOMS = [
  { href: "/studio", img: "/images/editorial/studio-aurora.jpg", w: 2720, h: 1530, label: "THE 3D STUDIO", title: "A little world of my own" },
  { href: "/", img: "/images/editorial/crt-aurora.png", w: 1254, h: 1254, label: "THE SCROLL STORY", title: "Thanchanok OS" },
  { href: "/v1#teaser", img: "/images/v2/teaser-still.jpg", w: 2880, h: 1800, label: "THE TEASER · 0:45", title: "A film rendered in code" },
];

function Rooms() {
  return (
    <div className={s.center}>
      <Eyebrow>A FEW MORE ROOMS</Eyebrow>
      <h2 className={`${s.title} ${s.rv}`} style={d(1)}>Pick a door, <em>step inside.</em></h2>
      <ul className={s.fan}>
        {ROOMS.map((room, j) => (
          <li key={room.href} className={s.rv} style={{ ...d(2 + j), "--k": j - 1 } as CSSProperties}>
            <a className={s.room} href={room.href}>
              <span className={s.roomImg}><Image src={room.img} alt="" width={room.w} height={room.h} sizes="320px" /></span>
              <span className={s.roomLabel}>{room.label}</span>
              <b>{room.title} <span aria-hidden="true">↗</span></b>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── 14 · Say hello ────────────────────────────────────────────────────── */

function Hello({ goTo }: PageBodyProps) {
  return (
    <div className={s.center}>
      <Eyebrow>THE NEXT CHAPTER</Eyebrow>
      <h2 className={`${s.helloTitle} ${s.rv}`} style={d(1)}>Good things start<br /><em>with a little hello.</em></h2>
      <div className={`${s.pillRow} ${s.rv}`} style={d(3)}>
        <a className={s.mail} href={`mailto:${CONTACT.email}`}>{CONTACT.email} <span aria-hidden="true">↗</span></a>
        <span className={s.pill}>{CONTACT.handle}</span>
      </div>
      <button type="button" className={`${s.pillLink} ${s.rv}`} style={d(4)} onClick={() => goTo(0)}>See it again <span aria-hidden="true">↻</span></button>
      <p className={`${s.footLine} ${s.rv}`} style={d(5)}>© THANCHANOK — BUILT WITH CURIOSITY · REACT · NEXT.JS · TYPESCRIPT</p>
    </div>
  );
}

/* ── the deck ──────────────────────────────────────────────────────────── */

const WORK_LOOK: { tone: Tone; ground: GroundKind }[] = [
  { tone: "flip", ground: "dots" },
  { tone: "light", ground: "arcs" },
  { tone: "sky", ground: "rings" },
  { tone: "flip", ground: "bands" },
];

export const PAGES: Page[] = [
  { id: "cover", label: "Cover", tone: "light", ground: "arcs", Body: Cover },
  { id: "formula", label: "The formula", tone: "blue", ground: "bands", Body: Formula },
  { id: "repos", label: "Repos, counted", tone: "sky", ground: "rings", Body: Repos },
  { id: "most-used", label: "Most used", tone: "flip", ground: "dots", Body: MostUsed },
  { id: "stack", label: "The whole stack", tone: "light", ground: "rain", Body: WholeStack },
  { id: "process", label: "How I work", tone: "blue", ground: "bands", Body: Process },
  ...work.map((project, j): Page => ({ id: `work-${project.id}`, label: project.name, ...WORK_LOOK[j % WORK_LOOK.length], edgesOnly: true, Body: workPage(project, j) })),
  { id: "layers", label: "Under the hood", tone: "light", ground: "rain", Body: Layers },
  { id: "promise", label: "The promise", tone: "blue", ground: "dots", Body: ThePromise },
  { id: "rooms", label: "More rooms", tone: "sky", ground: "arcs", Body: Rooms },
  { id: "hello", label: "Say hello", tone: "light", ground: "rain", Body: Hello },
];
