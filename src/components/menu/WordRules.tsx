"use client";

import { Toggle } from "@/components/ui";

import { WORD_PENALTY_SECONDS } from "@/shared/game/options";

type WordRulesProps = {
  hint: boolean;
  penalty: boolean;
  disabled?: boolean;
  onHintChange: (hint: boolean) => void;
  onPenaltyChange: (penalty: boolean) => void;
};

export default function WordRules({
  hint,
  penalty,
  disabled,
  onHintChange,
  onPenaltyChange,
}: WordRulesProps) {
  return (
    <div>
      <Toggle
        plain
        label="Word penalty"
        description={`Submitting an invalid word costs ${WORD_PENALTY_SECONDS} seconds.`}
        checked={penalty}
        disabled={disabled}
        onChange={onPenaltyChange}
      />
      <Toggle
        plain
        label="Word hint"
        description={
          penalty
            ? "Not used while Word penalty is on."
            : "Shows if the selected word is valid."
        }
        checked={hint && !penalty}
        disabled={disabled || penalty}
        onChange={onHintChange}
      />
    </div>
  );
}
