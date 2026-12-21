import { useSyncExternalStore } from "react";

import { useReduceMotion } from "@/client/settings/preferences";

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export const useReducedMotion = (): boolean => {
  const system = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  const [setting] = useReduceMotion();

  return setting === "on" || (setting === "system" && system);
};
