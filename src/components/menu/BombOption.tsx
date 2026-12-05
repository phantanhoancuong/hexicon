"use client";

import { Toggle } from "@/components/ui";

import { BOMB_RADIUS } from "@/game/constants";
import type { Mode } from "@/game/mode";

import { explosion } from "@/icons";

import { useBombs } from "@/lib/settings";

/** Menu toggle for the option if the game has a bomb tile. */
export default function BombOption({ mode }: { mode: Mode }) {
  const [bombs, setBombs] = useBombs(mode);

  return (
    <Toggle
      plain
      icon={explosion}
      label="Bomb tile"
      description={`Capturing the bomb blasts enemy tiles within ${BOMB_RADIUS}\u00A0tiles.`}
      checked={bombs}
      onChange={setBombs}
    />
  );
}
