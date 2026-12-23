import type { Dictionary } from "@/shared/game/dictionary";
import { getGameOutcome, isSelectable } from "@/shared/game/grid";
import { getTile, keyToCoord } from "@/shared/game/hex";
import {
  applyMove,
  createGameState,
  dealState,
  nextGame,
} from "@/shared/game/state";
import { type GameState, type Move, PLAYERS } from "@/shared/game/types";

import type { Sides } from "@server/room/lobby";

/** The game of a room, as it is kept in storage. */
export type StoredGame = {
  state: GameState;

  /** When the current turn runs out, in milliseconds. `null` once the game is over. */
  turnEndsAt: number | null;

  /** How long each turn of this game lasts, in milliseconds. */
  turnMs: number;
};

/** What a submitted word did to a game. */
export type WordOutcome = {
  game: StoredGame;

  /** `true` if the word was invalid and cost the player time. */
  penalized: boolean;
};

/** Wraps a state with the time its turn runs out, or with no time if the game is over. */
const withTurnClock = (
  state: GameState,
  now: number,
  turnMs: number,
): StoredGame => ({
  state,
  turnEndsAt: getGameOutcome(state.grid).over ? null : now + turnMs,
  turnMs,
});

/**
 * Checks if a game is being played right now.
 *
 * @param game - The game of the room, or `null` if none has started.
 * @returns `false` if there is no game, or if it is over.
 */
export const isRunning = (game: StoredGame | null): boolean =>
  game !== null && game.turnEndsAt !== null;

/**
 * Starts a game.
 *
 * The first game starts with Player 1.
 * The next game starts on a fresh board with the same wins and the same starting player.
 *
 * @param previous - The game that has finished in this room, or `null` if there is none.
 * @param dictionary - Used to deal letters.
 * @param alternate - Whether the player who goes first alternates between matches. If not the same player starts again.
 * @param bombs - Whether the game has a bomb tile.
 * @param wildcards - Whether the game has a wildcard tile.
 * @param wordPenaltySeconds - How many seconds to take off a turn for an invalid word.
 * @param wordHint - Whether the game shows if the selected word is in the dictionary.
 * @param turnMs - How long each turn lasts, in milliseconds.
 * @param now - The time now, in milliseconds.
 * @returns The new game.
 */
export const startGame = (
  previous: StoredGame | null,
  dictionary: Dictionary,
  alternate: boolean,
  bombs: boolean,
  wildcards: boolean,
  wordPenaltySeconds: number,
  wordHint: boolean,
  turnMs: number,
  now: number,
): StoredGame =>
  withTurnClock(
    previous === null
      ? dealState(
          createGameState(
            PLAYERS[0],
            bombs,
            wildcards,
            wordPenaltySeconds,
            wordHint,
          ),
          dictionary,
        )
      : nextGame(
          previous.state,
          dictionary,
          alternate,
          bombs,
          wildcards,
          wordPenaltySeconds,
          wordHint,
        ),
    now,
    turnMs,
  );

/**
 * Checks if it is a player's turn.
 *
 * @param game - The game.
 * @param sides - The side each player has selected.
 * @param token - The player.
 * @returns `true` if the game is running and the player has the side whose turn it is.
 */
export const isTurnOf = (
  game: StoredGame,
  sides: Sides,
  token: string,
): boolean => isRunning(game) && sides[token] === game.state.currentPlayer;

/**
 * Applies a move and starts the clock of the next turn.
 *
 * @param game - The game before the move.
 * @param move - The move of the current player.
 * @param dictionary - Used to check words and to deal letters.
 * @param now - The time now, in milliseconds.
 * @returns The game after the move, or `null` if the move was refused.
 */
const playMove = (
  game: StoredGame,
  move: Move,
  dictionary: Dictionary,
  now: number,
): StoredGame | null => {
  const result = applyMove(game.state, move, dictionary);
  return result.ok ? withTurnClock(result.state, now, game.turnMs) : null;
};

/**
 * Plays a word for the current player. *
 *
 * If the word penalty is on, an invalid word isn't refused but would penalize the player by taking off `wordPenaltySeconds` off the turn.
 *
 * @param game - The game before the word.
 * @param keys - Keys of the selected tiles, in word order.
 * @param dictionary - Used to check the word and to deal letters.
 * @param now - The time now, in milliseconds.
 * @returns The game after the word and whether it was penalized, or `null` if the word was refused.
 */
export const playWord = (
  game: StoredGame,
  keys: string[],
  dictionary: Dictionary,
  now: number,
): WordOutcome | null => {
  const result = applyMove(game.state, { type: "submit", keys }, dictionary);
  if (result.ok) {
    return {
      game: withTurnClock(result.state, now, game.turnMs),
      penalized: false,
    };
  }

  if (
    result.reason !== "invalid-word" ||
    game.state.wordPenaltySeconds === 0 ||
    game.turnEndsAt === null
  )
    return null;

  const turnEndsAt = game.turnEndsAt - game.state.wordPenaltySeconds * 1000;
  if (turnEndsAt > now)
    return { game: { ...game, turnEndsAt }, penalized: true };

  const passed = playMove(
    game,
    { type: "pass", reason: "timeout" },
    dictionary,
    now,
  );
  return passed === null ? null : { game: passed, penalized: false };
};

/**
 * Passes the turn if the current player has run out of time.
 *
 * @param game - The game.
 * @param dictionary - Used to deal letters.
 * @param now - The time now, in milliseconds.
 * @returns The game after the pass, or `game` itself if the turn has not run out.
 */
export const expireTurn = (
  game: StoredGame,
  dictionary: Dictionary,
  now: number,
): StoredGame => {
  if (game.turnEndsAt === null || now < game.turnEndsAt) return game;
  return (
    playMove(game, { type: "pass", reason: "timeout" }, dictionary, now) ?? game
  );
};

/**
 * How long until the turn runs out.
 *
 * @param game - The game.
 * @param now - The time now, in milliseconds.
 * @returns The milliseconds left, or `null` if the game is over.
 */
export const msUntilTurnEnds = (
  game: StoredGame,
  now: number,
): number | null =>
  game.turnEndsAt === null ? null : Math.max(0, game.turnEndsAt - now);

/**
 * Validates and cleans the selected tiles that a client sent, before the server passes them on to the opponent.
 *
 * @param game - The game.
 * @param keys - Tile keys sent by a player, in the order they were picked.
 * @returns The keys that are tiles a player can select, in the same order and without repeats.
 */
export const selectableKeys = (game: StoredGame, keys: string[]): string[] => {
  const seen = new Set<string>();
  return keys.filter((key) => {
    if (seen.has(key)) return false;
    const tile = getTile(game.state.grid, keyToCoord(key));
    if (!tile || !isSelectable(tile)) return false;
    seen.add(key);
    return true;
  });
};
