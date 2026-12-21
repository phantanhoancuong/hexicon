"use client";

import { useEffect } from "react";

import { loadDictionary } from "@/client/dictionary/loadDictionary";

/** Starts loading the dictionary in the background. */
export default function DictionaryPreload() {
  useEffect(() => {
    loadDictionary().catch(() => {});
  }, []);

  return null;
}
