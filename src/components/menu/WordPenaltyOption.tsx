"use client";

import { Toggle } from "@/components/ui";

import { WORD_PENALTY_SECONDS } from "@/game/constants";
import type { Mode } from "@/game/mode";

import { useWordPenalty } from "@/lib/settings";

/** Menu toggle for the option if submitting an invalid word is penalized. */
export default function WordPenaltyOption({ mode }: { mode: Mode }) {
  const [wordPenalty, setWordPenalty] = useWordPenalty(mode);

  return (
    <Toggle
      plain
      label="Word penalty"
      description={`Submitting an invalid word costs ${WORD_PENALTY_SECONDS} seconds.`}
      checked={wordPenalty}
      onChange={setWordPenalty}
    />
  );
}
