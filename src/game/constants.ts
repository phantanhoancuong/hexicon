import { HexCoord, Player } from "@/types/HexTile";

/** The players, in turn order. */
export const PLAYERS = [1, 2] as const;

/** Number of tiles in each column, from left to right. */
export const COLUMN_HEIGHTS = [6, 7, 6, 7, 6, 7, 6];

/** Where each player's capital is when a game starts. */
export const CAPITAL_COORDS: Record<Player, HexCoord> = {
  1: { q: 1, r: 0 },
  2: { q: 5, r: 2 },
};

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

/** The six direction offsets to a tile's neighbors. */
export const NEIGHBOR_OFFSETS: readonly HexCoord[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

/** English Scrabble tile counts, used as simple letter frequencies. */
export const LETTER_COUNTS: Record<string, number> = {
  A: 9,
  B: 2,
  C: 2,
  D: 4,
  E: 12,
  F: 2,
  G: 3,
  H: 2,
  I: 9,
  J: 1,
  K: 1,
  L: 4,
  M: 2,
  N: 6,
  O: 8,
  P: 2,
  Q: 1,
  R: 6,
  S: 4,
  T: 6,
  U: 4,
  V: 2,
  W: 2,
  X: 1,
  Y: 2,
  Z: 1,
};
export const LETTER_POOL = Object.entries(LETTER_COUNTS)
  .map(([letter, count]) => letter.repeat(count))
  .join("");

/** How long a player has for a turn. */
export const TURN_SECONDS = 90;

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

/** How long a notice stays on screen. */
export const NOTICE_MS = 4000;

/** Pause at the start of a turn before the turn clock starts. */
export const TURN_PAUSE_MS = 2000;

/** The bot thinks for a random time between `BOT_THINK_MIN_MS` and `BOT_THINK_MAX_MS` before it moves. */
export const BOT_THINK_MIN_MS = 2000;
export const BOT_THINK_MAX_MS = 10000;

/** The time between the bot selecting one tile and next. */
export const BOT_TILE_MS = 450;

/** How long the bot pauses on its finished word before submitting it. */
export const BOT_SUBMIT_MS = 2000;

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
