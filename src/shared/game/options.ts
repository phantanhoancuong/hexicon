/** The bot's difficulty levels. */
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** The game modes to play. */
export const MODES = ["online", "local", "bot"] as const;
export type Mode = (typeof MODES)[number];

/** How far an explosion reaches, in tiles: enemy tiles this close to the bomb turn neutral. */
export const BOMB_RADIUS = 2;
/** A new bomb is placed more than this many tiles from every capital, unless no tile is that far. */
export const BOMB_CAPITAL_BUFFER = 2;
/** How much more uneven than the most even tile a new bomb's tile may be, in tiles. */
export const BOMB_BALANCE = 1;
/** A new bomb is placed at least this many tiles from the land of the player who moves next.*/
export const BOMB_REACH = 3;

export const WILDCARD = "?";
/** A wildcard that is missing from the board is placed when the turn number is a multiple of this. */
export const WILDCARD_INTERVAL = 5;

/** How much more uneven than the most even tile a wildcard's tile may be, in tiles. */
export const WILDCARD_BALANCE = 1;

/** How long a player has for a turn. */
export const TURN_SECONDS = 90;

/** Pause at the start of a turn before the turn clock starts. */
export const TURN_PAUSE_MS = 2000;

/**
 * Works out how long a turn lasts.
 *
 * Includes the pause at the start and the time a player has per turn.
 *
 * @param turnSeconds - How many seconds the player has for the turn.
 * @returns The length of the turn, in milliseconds.
 */
export const turnMsFor = (turnSeconds: number): number =>
  TURN_PAUSE_MS + turnSeconds * 1000;

/** Turn time values a game accepts, in seconds. */
export const TURN_SECONDS_OPTIONS = [60, 90, 120] as const;
export type TurnSeconds = (typeof TURN_SECONDS_OPTIONS)[number];

/**
 * Checks if a value is one of the accepted turn time values.
 *
 * @param value - The value to check.
 * @returns `true` if the value is a valid turn time.
 */
export const isTurnSeconds = (value: unknown): value is TurnSeconds =>
  typeof value === "number" &&
  TURN_SECONDS_OPTIONS.some((seconds) => seconds === value);

/** Default value for the setting whether the first player alternates between games. */
export const DEFAULT_ALTERNATE = true;

/** Default value for the setting whether the game has a bomb tile. */
export const DEFAULT_BOMBS = false;

/** Default value for the setting whether the game has a wildcard tile. */
export const DEFAULT_WILDCARDS = false;

/** Default value for the setting whether submitting an invalid word is penalized. */
export const DEFAULT_WORD_PENALTY = false;

/** How many seconds is penalized for submitting an invalid word. */
export const WORD_PENALTY_SECONDS = 15;
