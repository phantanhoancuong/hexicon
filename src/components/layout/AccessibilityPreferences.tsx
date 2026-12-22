"use client";

import { useEffect } from "react";

import {
  useColorBlind,
  useReduceMotion,
  useTextSize,
} from "@/client/settings/preferences";

export default function AccessibilityPreferences() {
  const [colorBlind] = useColorBlind();
  const [reduceMotion] = useReduceMotion();
  const [textSize] = useTextSize();

  useEffect(() => {
    document.documentElement.dataset.palette = colorBlind
      ? "color-blind"
      : "default";
  }, [colorBlind]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
  }, [textSize]);

  return null;
}
