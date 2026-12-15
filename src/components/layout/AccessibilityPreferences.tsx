"use client";

import { useEffect } from "react";

import { useReduceMotion, useTextSize } from "@/lib/settings";

export default function AccessibilityPreferences() {
  const [reduceMotion] = useReduceMotion();
  const [textSize] = useTextSize();

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
  }, [textSize]);

  return null;
}
