"use client";

import { useState } from "react";
import { easeOut, r2, range, useProgress } from "./engine";
import { useEnv } from "./context";
import { Label } from "./chapters";
import { STACK_SOURCE, STACK_TOTAL_REPOS, stack, stackLevel } from "@/data/stack";
import s from "./v2.module.css";

export default function Stack() {
  const p = useProgress(4);
  const { reduced } = useEnv();
  const [picked, setPicked] = useState<string | null>(null);
  const pickedTool = picked ? stack.flatMap((c) => c.tools).find((t) => t.name === picked) : undefined;
  const total = reduced ? STACK_TOTAL_REPOS : Math.round(STACK_TOTAL_REPOS * easeOut(range(p, 0, 0.2)));

  return (
    <>
      <div className={s.stackGlow} aria-hidden="true" />
      <Label className={s.chapterLabel}>{"// 04 — STACK, COUNTED FROM MY REPOS"}</Label>
      <h2 className={s.stackTitle}>
        <span aria-hidden="true">{total}</span><span className={s.srOnly}>{STACK_TOTAL_REPOS}</span> repos, <em>one curious stack.</em>
      </h2>
      <div className={s.stackMeta}>
        <span>{STACK_SOURCE}</span>
        <span aria-live="polite" data-on={pickedTool ? true : undefined}>
          {pickedTool
            ? `${pickedTool.name.toUpperCase()} — IN ${pickedTool.repos} OF ${STACK_TOTAL_REPOS} REPOS`
            : "TAP A TOOL · NUMBER = REPOS THAT USE IT"}
        </span>
      </div>
      <div className={s.stackRows}>
        {stack.map((cat, i) => {
          const a = 0.06 + i * 0.1;
          const kr = easeOut(range(p, a, a + 0.16));
          return (
            <div key={cat.name} className={s.stackRow} style={{ opacity: r2(kr), transform: `translateX(${r2((1 - kr) * -60)}px)` }}>
              <div className={s.stackCat}>
                <span data-on={kr > 0.99 || undefined}>{cat.name}</span>
                <span>{`${cat.tools.length} ${cat.tools.length > 1 ? "TOOLS" : "TOOL"}`}</span>
              </div>
              <ul className={s.chips}>
                {cat.tools.map((tool, j) => {
                  const kc = easeOut(range(p, a + 0.03 * j, a + 0.12 + 0.03 * j));
                  const sel = picked === tool.name;
                  return (
                    <li key={tool.name}>
                      <button type="button" className={s.chip} data-level={stackLevel(tool.repos)} aria-pressed={sel}
                        aria-label={`${tool.name}, used in ${tool.repos} of ${STACK_TOTAL_REPOS} repos`}
                        onClick={() => setPicked(sel ? null : tool.name)}
                        style={{ opacity: r2(kc), transform: `translateY(${r2((1 - kc) * 18)}px) scale(${sel ? 1.06 : 1})` }}>
                        {tool.name}
                        <span className={s.chipCount}>{Math.round(tool.repos * kc)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}
