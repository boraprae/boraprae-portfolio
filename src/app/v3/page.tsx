import type { Metadata } from "next";
import { Geist, Prompt } from "next/font/google";
import ThanchanokV3 from "@/components/v3/thanchanok-v3";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const prompt = Prompt({ subsets: ["thai", "latin"], weight: ["400", "500", "600"], variable: "--font-prompt", display: "swap" });

export const metadata: Metadata = {
  title: "v3 — Thanchanok, page by page",
  robots: { index: false },
};

export default function V3() {
  return (
    <div className={`${geist.variable} ${prompt.variable}`}>
      <ThanchanokV3 />
    </div>
  );
}
