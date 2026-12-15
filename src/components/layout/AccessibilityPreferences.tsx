"use client";

import { useEffect } from "react";

import { useReduceMotion } from "@/lib/settings";

export default function AccessibilityPreferences() {
  const [reduceMotion] = useReduceMotion();

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotion;
  }, [reduceMotion]);

  return null;
}
