"use client";

import { Toggle } from "@/components/ui";

import type { Mode } from "@/game/mode";

import { useAlternate } from "@/lib/settings";

/** Menu toggle for option if the player to play the first turn alternates between games. */
export default function AlternateOption({ mode }: { mode: Mode }) {
  const [alternate, setAlternate] = useAlternate(mode);

  return (
    <Toggle
      plain
      label="Alternate first turn"
      description="Players take turns going first between each new game."
      checked={alternate}
      onChange={setAlternate}
    />
  );
}
