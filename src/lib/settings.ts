import { createSetting } from "@/lib/createSetting";
import { isBoolean } from "@/lib/guards";

import {
  DEFAULT_ALTERNATE,
  DEFAULT_BOMBS,
  DEFAULT_WILDCARDS,
  DEFAULT_WORD_PENALTY,
  isTurnSeconds,
  TURN_SECONDS,
  type TurnSeconds,
} from "@/game/constants";
import { DIFFICULTIES, Difficulty } from "@/game/difficulty";
import { Mode, MODES } from "@/game/mode";

/**
 * Makes a version of `createSetting()` with scoped mode.
 *
 * A setting created with this is saved under a key that starts with the mode, such as `bot:difficulty`.
 *
 * @param mode - The mode the settings belong to.
 * @returns A `createSetting()` for a particular mode.
 */
const createModeSetting =
  (mode: Mode) =>
  <T>(
    name: string,
    defaultValue: T,
    validate: (value: unknown) => value is T,
  ) =>
    createSetting(`${mode}:${name}`, defaultValue, validate);

const createLocalSetting = createModeSetting("local");
const createBotSetting = createModeSetting("bot");
const createOnlineSetting = createModeSetting("online");

/** If the screen flips each turn in local play. */
export const useFlip = createLocalSetting("flip", false, isBoolean);

/** The bot's difficulty. */
export const useDifficulty = createBotSetting<Difficulty>(
  "difficulty",
  "medium",
  (value): value is Difficulty =>
    typeof value === "string" && DIFFICULTIES.some((level) => level === value),
);

/** The selected game mode */
export const useMode = createSetting<Mode>(
  "mode",
  "bot",
  (value): value is Mode =>
    typeof value === "string" && MODES.some((mode) => mode === value),
);

export const useVolume = createSetting(
  "volume",
  100,
  (value): value is number =>
    typeof value === "number" && value >= 0 && value <= 100,
);

export const useColorBlind = createSetting("colorBlind", false, isBoolean);

/** If an outline is drawn around each player's territory. */
export const useTerritoryOutline = createSetting(
  "territoryOutline",
  false,
  isBoolean,
);

/** How big text and buttons are. */
export const useTextSize = createSetting<TextSize>(
  "textSize",
  "normal",
  (value): value is TextSize =>
    typeof value === "string" && TEXT_SIZES.some((size) => size === value),
);
export const TEXT_SIZES = ["normal", "large", "larger"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

/** If animations are reduced. */
export const useReduceMotion = createSetting<ReduceMotionMode>(
  "reduceMotion",
  "system",
  (value): value is ReduceMotionMode =>
    typeof value === "string" &&
    REDUCE_MOTION_MODES.some((mode) => mode === value),
);
export const REDUCE_MOTION_MODES = ["system", "on", "off"] as const;
export type ReduceMotionMode = (typeof REDUCE_MOTION_MODES)[number];

const alternateByMode = {
  local: createLocalSetting("alternate", DEFAULT_ALTERNATE, isBoolean),
  bot: createBotSetting("alternate", DEFAULT_ALTERNATE, isBoolean),
  online: createOnlineSetting("alternate", DEFAULT_ALTERNATE, isBoolean),
} satisfies Record<Mode, unknown>;

/** If the first turn belongs to alternating players between matches. */
export const useAlternate = (mode: Mode) => alternateByMode[mode]();

const bombsByMode = {
  local: createLocalSetting("bombs", DEFAULT_BOMBS, isBoolean),
  bot: createBotSetting("bombs", DEFAULT_BOMBS, isBoolean),
  online: createOnlineSetting("bombs", DEFAULT_BOMBS, isBoolean),
} satisfies Record<Mode, unknown>;

/** If the game has a bomb tile. */
export const useBombs = (mode: Mode) => bombsByMode[mode]();

const wildcardsByMode = {
  local: createLocalSetting("wildcards", DEFAULT_WILDCARDS, isBoolean),
  bot: createBotSetting("wildcards", DEFAULT_WILDCARDS, isBoolean),
  online: createOnlineSetting("wildcards", DEFAULT_WILDCARDS, isBoolean),
} satisfies Record<Mode, unknown>;

/** If the game has a wildcard tile. */
export const useWildcards = (mode: Mode) => wildcardsByMode[mode]();

const wordPenaltyByMode = {
  local: createLocalSetting("wordPenalty", DEFAULT_WORD_PENALTY, isBoolean),
  bot: createBotSetting("wordPenalty", DEFAULT_WORD_PENALTY, isBoolean),
  online: createOnlineSetting("wordPenalty", DEFAULT_WORD_PENALTY, isBoolean),
} satisfies Record<Mode, unknown>;

/** If submitting an invalid word is penalized. */
export const useWordPenalty = (mode: Mode) => wordPenaltyByMode[mode]();

const turnSecondsByMode = {
  local: createLocalSetting<TurnSeconds>(
    "turnSeconds",
    TURN_SECONDS,
    isTurnSeconds,
  ),
  bot: createBotSetting<TurnSeconds>(
    "turnSeconds",
    TURN_SECONDS,
    isTurnSeconds,
  ),
  online: createOnlineSetting<TurnSeconds>(
    "turnSeconds",
    TURN_SECONDS,
    isTurnSeconds,
  ),
} satisfies Record<Mode, unknown>;

export const useTurnSeconds = (mode: Mode) => turnSecondsByMode[mode]();
