"use client";

import { SegmentedControl, Toggle } from "@/components/ui";

import {
  WORD_PENALTY_SECONDS_OPTIONS,
  type WordPenaltySeconds,
} from "@/shared/game/options";

const PENALTY_OPTIONS = WORD_PENALTY_SECONDS_OPTIONS.map((seconds) => ({
  value: seconds,
  label: seconds === 0 ? "Off" : `${seconds}s`,
}));

type WordRulesProps = {
  hint: boolean;
  penalty: WordPenaltySeconds;
  disabled?: boolean;
  onHintChange: (hint: boolean) => void;
  onPenaltyChange: (penalty: WordPenaltySeconds) => void;
};

export default function WordRules({
  hint,
  penalty,
  disabled,
  onHintChange,
  onPenaltyChange,
}: WordRulesProps) {
  const penalized = penalty > 0;

  return (
    <div>
      <SegmentedControl
        plain
        label="Word penalty"
        description="Time penalty for an invalid word."
        options={PENALTY_OPTIONS}
        value={penalty}
        disabled={disabled}
        onChange={onPenaltyChange}
      />
      <Toggle
        plain
        label="Word hint"
        description={
          penalized
            ? "Not used while Word penalty is on."
            : "Shows if the selected word is in the dictionary."
        }
        checked={hint && !penalized}
        disabled={disabled || penalized}
        onChange={onHintChange}
      />
    </div>
  );
}
