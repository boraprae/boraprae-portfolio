/**
 * Chapter 04 — "Stack, counted".
 * Each number is how many of my repos use that tool (GitHub @boraprae + local
 * repos, only repos I wrote code in). Edit the counts here; the chapter reads
 * this file and nothing else.
 */
export type StackTool = { name: string; repos: number };
export type StackCategory = { name: string; tools: StackTool[] };

export const STACK_TOTAL_REPOS = 30;

export const STACK_SOURCE = "GITHUB @BORAPRAE + LOCAL REPOS · ONLY REPOS I WROTE CODE IN";

const t = (name: string, repos: number): StackTool => ({ name, repos });

export const stack: StackCategory[] = [
  { name: "LANGUAGES", tools: [t("TypeScript", 13), t("JavaScript", 7), t("Dart", 7), t("Python", 2), t("Go", 1), t("Java", 1), t("PHP", 1)] },
  { name: "FRONTEND", tools: [t("React", 18), t("Next.js", 10), t("Tailwind CSS", 9), t("Vite", 3), t("Radix UI", 1), t("MUI", 1), t("Bootstrap", 1)] },
  { name: "STATE & DATA FETCHING", tools: [t("TanStack Query", 2), t("Zod", 2), t("Zustand", 1)] },
  { name: "MOTION & 3D", tools: [t("Three.js", 2), t("Remotion", 1), t("Framer Motion", 1), t("MediaPipe", 1)] },
  { name: "MOBILE", tools: [t("Flutter", 7), t("GetX", 4)] },
  { name: "BACKEND", tools: [t("Node.js · Express", 3), t("NestJS", 2), t("Socket.IO", 2), t("TypeORM", 1)] },
  { name: "DATABASES", tools: [t("MySQL", 3), t("MongoDB", 2), t("PostgreSQL", 2), t("Supabase", 1), t("Redis", 1)] },
  { name: "TESTING & TOOLING", tools: [t("Playwright", 2), t("Vitest", 2), t("Jest", 2), t("Docker", 2), t("Turborepo", 1)] },
];

/** Chip weight: ≥7 filled, 3–6 tinted, 2 light tint, 1 outline. */
export function stackLevel(repos: number): 0 | 1 | 2 | 3 {
  if (repos >= 7) return 3;
  if (repos >= 3) return 2;
  if (repos >= 2) return 1;
  return 0;
}
