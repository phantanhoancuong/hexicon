"use client";

import { useTheme } from "next-themes";
import { flushSync } from "react-dom";

import { useReducedMotion } from "@/client/ui/useReducedMotion";

export function useThemeTransition() {
  const { theme, setTheme } = useTheme();
  const reducedMotion = useReducedMotion();

  const changeTheme = (next: string) => {
    if (reducedMotion || !document.startViewTransition) {
      setTheme(next);
      return;
    }

    document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
  };

  return { theme, setTheme: changeTheme };
}
