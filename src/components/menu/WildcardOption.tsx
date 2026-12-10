"use client";

import { Toggle } from "@/components/ui";

import type { Mode } from "@/game/mode";

import { help } from "@/icons";

import { useWildcards } from "@/lib/settings";

/** Menu toggle for the option if the game has a wildcard tile. */
export default function WildcardOption({ mode }: { mode: Mode }) {
  const [wildcards, setWildcards] = useWildcards(mode);

  return (
    <Toggle
      plain
      icon={help}
      label="Wildcard tile"
      description={`Wildcard can substitute for any letter in a word.`}
      checked={wildcards}
      onChange={setWildcards}
    />
  );
}
