"use client";

import { createContext, useContext } from "react";

export type V2Env = {
  /** prefers-reduced-motion: chapters are static and unpinned. */
  reduced: boolean;
  /** Narrow screens use the 430×900 portrait canvas. */
  portrait: boolean;
  /** Scroll to chapter i at progress frac; stops the tour. */
  goTo: (i: number, frac?: number) => void;
};

export const V2Context = createContext<V2Env>({ reduced: false, portrait: false, goTo: () => {} });

export const useEnv = () => useContext(V2Context);
