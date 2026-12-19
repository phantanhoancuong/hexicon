"use client";

import { SegmentedControl, Toggle } from "@/components/ui";

import {
  BOMB_RADIUS,
  TURN_SECONDS_OPTIONS,
  WORD_PENALTY_SECONDS,
} from "@/game/constants";
import { DIFFICULTIES, type Mode } from "@/game/options";

import { explosion, help } from "@/icons";

import {
  useAlternate,
  useBombs,
  useDifficulty,
  useFlip,
  useTurnSeconds,
  useWildcards,
  useWordPenalty,
} from "@/lib/settings";

/** Menu toggle for option if the player to play the first turn alternates between games. */
export function AlternateOption({ mode }: { mode: Mode }) {
  const [alternate, setAlternate] = useAlternate(mode);

  return (
    <Toggle
      plain
      label="Alternate first turn"
      description="Players alternate going first."
      checked={alternate}
      onChange={setAlternate}
    />
  );
}

/**
 * Menu switch for AUTO FLIP in local play.
 *
 * Chooses if the screen turns around, towards the player on the other side of the device on local play.
 */
export function AutoFlipOption() {
  const [flip, setFlip] = useFlip();

  return (
    <Toggle
      plain
      label="Auto flip"
      description="Flips the screen on player 2's turn."
      checked={flip}
      onChange={setFlip}
    />
  );
}

/** Menu toggle for the option if the game has a bomb tile. */
export function BombOption({ mode }: { mode: Mode }) {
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

/** Creates a choice for each difficulty level. */
const DIFFICULTY_OPTIONS = DIFFICULTIES.map((level) => ({
  value: level,
  label: level,
}));

/** Menu control for picking the bot's difficulty. */
export function DifficultySelect() {
  const [difficulty, setDifficulty] = useDifficulty();

  return (
    <SegmentedControl
      plain
      label="Bot difficulty"
      options={DIFFICULTY_OPTIONS}
      value={difficulty}
      onChange={setDifficulty}
    />
  );
}

const TURN_TIME_OPTIONS = TURN_SECONDS_OPTIONS.map((seconds) => ({
  value: seconds,
  label: `${seconds}s`,
}));

export function TurnTimeSelect({ mode }: { mode: Mode }) {
  const [turnSeconds, setTurnSeconds] = useTurnSeconds(mode);

  return (
    <SegmentedControl
      plain
      label="Turn time"
      options={TURN_TIME_OPTIONS}
      value={turnSeconds}
      onChange={setTurnSeconds}
    />
  );
}

/** Menu toggle for the option if the game has a wildcard tile. */
export function WildcardOption({ mode }: { mode: Mode }) {
  const [wildcards, setWildcards] = useWildcards(mode);

  return (
    <Toggle
      plain
      icon={help}
      label="Wildcard tile"
      description="Wildcard can substitute for any letter in a word."
      checked={wildcards}
      onChange={setWildcards}
    />
  );
}

/** Menu toggle for the option if submitting an invalid word is penalized. */
export function WordPenaltyOption({ mode }: { mode: Mode }) {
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
