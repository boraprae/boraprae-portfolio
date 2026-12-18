"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { profile } from "@/data/portfolio";
import FocusPresentation from "@/components/focus-presentation";
import s from "@/app/editorial.module.css";
import v from "@/components/v2/v2.module.css";
import { CONTACT, work } from "@/data/work";

type WindowName = "toolkit" | "about" | "notes" | "wallpaper";
const files: { id: WindowName; label: string; icon: string }[] = [
  { id: "about", label: "About.txt", icon: "↗" },
  { id: "toolkit", label: "Toolkit.html", icon: "⌘" },
  { id: "notes", label: "Notes.md", icon: "≡" },
  { id: "wallpaper", label: "Somewhere.jpg", icon: "▧" },
];

export default function PortfolioDesktop() {
  const [open, setOpen] = useState<WindowName | null>("toolkit");
  const [expanded, setExpanded] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const fileRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const present = () => { setOpen("toolkit"); setExpanded(false); setPosition({ x: 0, y: 0 }); };
    window.addEventListener("portfolio:present", present);
    return () => window.removeEventListener("portfolio:present", present);
  }, []);

  function show(id: WindowName) { setPosition({ x: 0, y: 0 }); setExpanded(true); setOpen(id); }
  function close() {
    const index = files.findIndex(file => file.id === open);
    setOpen(null);
    fileRefs.current[index]?.focus({ preventScroll: true });
  }
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button") || window.innerWidth < 750) return;
    drag.current = { x: event.clientX, y: event.clientY, startX: position.x, startY: position.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) return;
    setPosition({
      x: Math.max(-120, Math.min(120, current.startX + event.clientX - current.x)),
      y: Math.max(-50, Math.min(50, current.startY + event.clientY - current.y)),
    });
  }

  return <div className={s.desktopOS} data-desktop-content data-open-window={open || "none"} data-expanded={expanded}>
    <Image className={s.wallpaper} src="/images/editorial/aurora-wallpaper.jpg" alt="" fill sizes="100vw" />
    <div className={s.desktopMessage}>A curious mind.<br/><em>A few open windows.</em></div>
    <div className={s.desktopFiles} aria-label="Desktop files" data-desktop-controls>
      {files.map((file, index) => <button key={file.id} ref={node => { fileRefs.current[index] = node; }} onClick={() => show(file.id)} aria-pressed={open === file.id}><span className={s.fileIcon}>{file.icon}</span>{file.label}</button>)}
      <a href="/studio"><span className={s.fileIcon}>✳</span>Studio.url</a>
    </div>
    <div className={s.windowEntrance}>
      {open && <section className={s.osWindow} style={{ translate: `${position.x}px ${position.y}px` }} aria-label={files.find(file => file.id === open)?.label} onKeyDown={event => { if (event.key === "Escape") close(); }}>
        <div className={s.titlebar} data-window-controls onPointerDown={startDrag} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
          <span>◈</span><span>{files.find(file => file.id === open)?.label}</span>
          <button aria-label={expanded ? "Restore window size" : "Expand window"} onClick={() => { setPosition({ x: 0, y: 0 }); setExpanded(!expanded); }}>□</button><button aria-label="Close window" onClick={close}>×</button>
        </div>
        <div className={s.windowBody}>
          {open === "toolkit" && <FocusPresentation/>}
          {open === "about" && <div className={s.aboutWindow}><Image src="/images/editorial/studio-aurora.jpg" alt="Generated illustration of a woman coding in a night studio" width={900} height={506}/><span className={s.micro}>A STUDIO STUDY / GENERATED ARTWORK</span><h3>Hello, I’m {profile.name}.</h3><p>{profile.introduction}</p><a href="/studio">Visit my interactive workspace ↗</a></div>}
          {open === "notes" && <div className={s.notesWindow}><span className={s.micro}>PERSONAL NOTES / ALWAYS IN PROGRESS</span><h3>Behind the code.</h3><details open><summary>01 — What I’m drawn to</summary><p>The place where engineering meets visual storytelling. Useful, clear interfaces with a little personality.</p></details><details><summary>02 — What is this website made of?</summary><p>Next.js, TypeScript, native scroll-driven animation, and a Three.js studio. The artwork is a visual exploration created for this portfolio.</p></details><details><summary>03 — A little beyond the screen</summary><p>Pixel art, retro design, and small things that spark a new idea.</p></details></div>}
          {open === "wallpaper" && <div className={s.wallpaperWindow}><Image src="/images/editorial/aurora-wallpaper.jpg" alt="Dark hills and a still lake under a cyan aurora" width={1440} height={810}/><p>Somewhere quiet. A generated night landscape under the aurora.</p></div>}
        </div>
      </section>}
    </div>
    <div className={s.taskbar} data-desktop-controls><span>✳ <b>Yainezu OS</b></span><span>GOOD THINGS TAKE A LITTLE CURIOSITY.</span><button onClick={() => show("toolkit")}>⌘ Open toolkit</button></div>
  </div>;
}

export function PlayfulShape() {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!start.current || !ref.current) return;
    const x = Math.max(-180, Math.min(180, event.clientX - start.current.x));
    const y = Math.max(-90, Math.min(90, event.clientY - start.current.y));
    ref.current.style.transform = `translate(${x}px, ${y}px) rotate(${x / 2}deg)`;
  }
  function reset() { start.current = null; if (ref.current) ref.current.style.transform = ""; }
  return <div className={s.shapePlayground}><span className={s.micro}>〈 DRAG A LITTLE CURIOSITY 〉</span><div className={s.playShape} ref={ref} role="button" tabIndex={0} aria-label="Play with shape. Drag or use arrow keys. Home resets." onPointerDown={event => { start.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={move} onPointerUp={reset} onPointerCancel={reset} onKeyDown={event => { if (event.key === "Home" || event.key === "Escape") reset(); else if (event.key.startsWith("Arrow")) { event.preventDefault(); if (ref.current) ref.current.style.transform = `rotate(${event.key === "ArrowLeft" ? -45 : 45}deg) scale(1.08)`; } }}><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="playGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#a5f3fc"/><stop offset="45%" stopColor="#38bdf8"/><stop offset="100%" stopColor="#2563eb"/></linearGradient></defs>{Array.from({length:8},(_,i)=><ellipse key={i} cx="100" cy="55" rx="29" ry="51" transform={`rotate(${i*45} 100 100)`}/>)}</svg></div></div>;
}

/* ── v2 · Thanchanok OS ──────────────────────────────────────────────────
   The same desktop idea, rebuilt for the v2 page: several windows open at
   once, the last one clicked or focused is on top, × or Esc closes it and
   focus goes back to its file. Layout lives in components/v2/v2.module.css. */

type OsFile = "about" | "projects" | "toolkit" | "teaser" | "contact";
const OS_FILES: { id: OsFile; icon: string; label: string }[] = [
  { id: "about", icon: "↗", label: "About.txt" },
  { id: "projects", icon: "▤", label: "Projects/" },
  { id: "toolkit", icon: "⌘", label: "Toolkit.app" },
  { id: "teaser", icon: "▶", label: "Teaser.mp4" },
  { id: "contact", icon: "@", label: "Contact.vcf" },
];
const OS_TOOLKIT = [
  ["INTERFACE", "React · Next.js · TypeScript · Tailwind"],
  ["MOTION", "Three.js · scroll storytelling · Remotion"],
  ["SERVICES", "NestJS · REST APIs"],
  ["DATA", "Supabase · PostgreSQL"],
];

const osClamp = (x: number) => Math.max(0, Math.min(1, x));
const osRange = (p: number, a: number, b: number) => osClamp((p - a) / (b - a));
const osEase = (t: number) => 1 - Math.pow(1 - t, 3);
const os2 = (x: number) => Math.round(x * 100) / 100;

export function ThanchanokDesktop({ progress: p }: { progress: number }) {
  const [order, setOrder] = useState<OsFile[]>(["about"]);
  const fileRefs = useRef<Partial<Record<OsFile, HTMLButtonElement | null>>>({});
  const winRefs = useRef<Partial<Record<OsFile, HTMLElement | null>>>({});

  const front = (id: OsFile) => setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id]));
  const focusWindow = (id: OsFile) => requestAnimationFrame(() => winRefs.current[id]?.focus({ preventScroll: true }));
  const open = (id: OsFile) => { front(id); focusWindow(id); };
  const close = (id: OsFile) => {
    setOrder((o) => o.filter((x) => x !== id));
    fileRefs.current[id]?.focus({ preventScroll: true });
  };

  const windowsIn = osRange(p, 0.3, 0.5);
  const taskbar = osEase(osRange(p, 0.5, 0.75));

  return (
    <div className={v.os}>
      <div className={v.osFiles} aria-label="Desktop files" role="group">
        {OS_FILES.map((file, j) => {
          const k = osEase(osRange(p, 0.15 + 0.06 * j, 0.4 + 0.06 * j));
          const on = order.includes(file.id);
          return (
            <button key={file.id} type="button" ref={(el) => { fileRefs.current[file.id] = el; }}
              className={v.osFile} data-open={on || undefined} aria-expanded={on} aria-controls={`os-${file.id}`}
              onClick={() => open(file.id)} style={{ opacity: os2(k), transform: `scale(${os2(0.6 + 0.4 * k)})` }}>
              <span className={v.osIcon} aria-hidden="true">{file.icon}</span>{file.label}
            </button>
          );
        })}
      </div>

      {OS_FILES.map((file) => {
        const z = order.indexOf(file.id);
        if (z < 0) return null;
        return (
          <section key={file.id} id={`os-${file.id}`} role="dialog" aria-label={file.label} tabIndex={-1}
            ref={(el) => { winRefs.current[file.id] = el; }}
            className={v.osWin} data-win={file.id} data-front={z === order.length - 1 || undefined}
            style={{ zIndex: 10 + z, opacity: os2(windowsIn) }}
            {...(windowsIn < 0.5 ? { inert: true } : {})}
            onPointerDown={() => front(file.id)} onFocus={() => front(file.id)}
            onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); close(file.id); } }}>
            <div className={v.osBar}>
              <span aria-hidden="true">◈</span><span className={v.osTitle}>{file.label}</span>
              <button type="button" onClick={() => close(file.id)} aria-label={`Close ${file.label}`}>×</button>
            </div>
            <div className={v.osBody}>
              {file.id === "about" && <>
                <div className={v.osPicture}><Image src="/images/editorial/studio-aurora.jpg" alt="Generated illustration of a woman coding in a night studio" fill sizes="470px" /></div>
                <h3>Hello, I’m Thanchanok.</h3>
                <p>A frontend developer with a curious mind and a soft spot for pixel art, retro design, and thoughtful digital experiences. Currently growing from frontend toward full-stack.</p>
              </>}
              {file.id === "projects" && <ul className={v.osGrid}>
                {work.map((project) => (
                  <li key={project.id}>
                    <div className={v.osThumb}><Image src={project.shots[project.shots.length - 1].src} alt="" fill sizes="240px" /></div>
                    <span>{project.name}</span>
                  </li>
                ))}
              </ul>}
              {file.id === "toolkit" && <dl className={v.osToolkit}>
                {OS_TOOLKIT.map(([name, tools], j) => (
                  <div key={name}><span>{`0${j + 1}`}</span><dt>{name}</dt><dd>{tools}</dd></div>
                ))}
              </dl>}
              {file.id === "teaser" && <>
                {/* TODO: point at the teaser's permanent home once /v1 is retired. */}
                <a className={v.osTeaser} href="/v1#teaser">
                  <Image src="/images/v2/teaser-still.jpg" alt="Still from the PearTeaser film" width={2880} height={1800} sizes="444px" />
                  <span className={v.playBadge} aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M8 5.4l10.5 6.6L8 18.6z" /></svg></span>
                  <span className={v.srOnly}>Watch the teaser</span>
                </a>
                <p className={v.osCaption}>PearTeaser — a teaser film written in code with Remotion.</p>
              </>}
              {file.id === "contact" && <>
                <p className={v.osCaption}>SAY HELLO</p>
                <a className={v.osMail} href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                <p className={v.osHandle}>{CONTACT.handle}</p>
              </>}
            </div>
          </section>
        );
      })}

      <div className={v.osTaskbar} style={{ transform: `translateY(${os2(48 * (1 - taskbar))}px)` }}>
        <b>✳ Thanchanok OS</b><span aria-hidden="true">|</span>
        {order.map((id) => (
          <button key={id} type="button" onClick={() => { front(id); focusWindow(id); }}>{OS_FILES.find((f) => f.id === id)?.label}</button>
        ))}
        <span className={v.osMotto}>GOOD THINGS TAKE A LITTLE CURIOSITY.</span>
      </div>
    </div>
  );
}
