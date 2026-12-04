"use client";

import { Toggle } from "@/components/ui";

import type { Mode } from "@/game/mode";

import { useBombs } from "@/lib/settings";

/** Menu toggle for the option if the game has a bomb tile. */
export default function BombOption({ mode }: { mode: Mode }) {
  const [bombs, setBombs] = useBombs(mode);

  return (
    <Toggle
      plain
      label="Bomb tile"
      description="Capturing the bomb tile clears the enemy tiles around it."
      checked={bombs}
      onChange={setBombs}
    />
  );
}
