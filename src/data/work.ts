/** Chapter 03 — "Selected work". Copy follows the v2 design canvas. */
export type WorkShot = { src: string; alt: string; width: number; height: number };
export type WorkProject = {
  id: string;
  name: string;
  /** Short name for the project switcher. */
  short: string;
  kicker: string;
  subtitle: string;
  description: string;
  stack?: string;
  accent: string;
  /** RGB triplet of the accent, for the background glow. */
  glow: string;
  /** TODO: real project URL. Every project links to "#" until one exists. */
  href: string;
  shots: WorkShot[];
};

export const work: WorkProject[] = [
  {
    id: "expedition",
    name: "Expedition 26",
    short: "Expedition 26",
    kicker: "01 — PORTFOLIO CONCEPT",
    subtitle: "Clair Obscur–inspired Frontend Portfolio",
    // TODO: placeholder description from the design canvas — replace with the real project write-up.
    description: "A portfolio inspired by the style of the game Clair Obscur: Expedition 33 — the frontend journey told as an expedition.",
    accent: "#e8c46a",
    glow: "232,196,106",
    href: "#", // TODO: link to the project
    shots: [{ src: "/projects/home-expedition.png", alt: "Expedition 26 — home screen", width: 1576, height: 823 }],
  },
  {
    id: "moonlit",
    name: "Moonlit Choices",
    short: "Moonlit Choices",
    kicker: "02 — INTERACTIVE STORY",
    subtitle: "Interactive Romantic Fantasy Web",
    // TODO: placeholder description from the design canvas — replace with the real project write-up.
    description: "ลิขิตรักใต้แสงจันทร์ — a story you read by choosing, painted in soft moonlight.",
    accent: "#f4a6c0",
    glow: "244,166,192",
    href: "#", // TODO: link to the project
    shots: [{ src: "/projects/home-moonlit.jpg", alt: "Moonlit Choices — home screen", width: 1600, height: 900 }],
  },
  {
    id: "little-house",
    name: "Little House Workspace",
    short: "Little House",
    kicker: "03 — 3D WORKSPACE",
    subtitle: "3D Interactive Cat Task & Repo Space",
    // TODO: placeholder description from the design canvas — replace with the real project write-up.
    description: "Make yourself at home. A little focus. A little cat nap — tasks and repos in a tiny 3D house.",
    accent: "#f2b880",
    glow: "242,184,128",
    href: "#", // TODO: link to the project
    shots: [{ src: "/projects/home-work.jpg", alt: "Little House Workspace — home screen", width: 1600, height: 900 }],
  },
  {
    id: "life-quest",
    name: "Life Quest Companion",
    short: "Life Quest",
    kicker: "04 — MOBILE-FIRST APP",
    subtitle: "Smart Daily Finance & Planning",
    description: "A private, mobile-first life planner in Thai. Cashflow and debt first — a daily spending ceiling and a 30/60/90-day outlook — then study and everyday missions.",
    stack: "Next.js · Supabase · PostgreSQL",
    accent: "#6ee7b7",
    glow: "110,231,183",
    href: "#", // TODO: link to the project
    shots: [
      { src: "/projects/home-life-mobile.png", alt: "Life Quest home screen in Thai", width: 430, height: 860 },
      { src: "/projects/life-finance.png", alt: "Life Quest finance screen", width: 430, height: 860 },
    ],
  },
];

export const CONTACT = {
  email: "thanchanok.thv@gmail.com",
  handle: "@mee.webdev",
};
