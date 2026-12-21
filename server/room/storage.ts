import {
  DEFAULT_ALTERNATE,
  DEFAULT_BOMBS,
  DEFAULT_WILDCARDS,
  DEFAULT_WORD_PENALTY,
  TURN_SECONDS,
} from "@/shared/game/options";

import type { RoomRules } from "@/shared/online/protocol";

import type { Sides } from "@server/room/lobby";
import type { StoredGame } from "@server/room/turn";

/** A stored value for a game room. */
export type Entry<T> = {
  /** The stored value, or the entry's default value. */
  get: () => Promise<T>;
  set: (value: T) => Promise<void>;
  /** Removes the stored value, so `get()` would return the default value. */
  remove: () => Promise<void>;
};

/**
 * Creates the storage of a game room.
 *
 * @param storage - The storage of the room's Durable Object.
 * @returns The room's entries, and `clear()` function to remove all the entries.
 */
export const createRoomStorage = (storage: DurableObjectStorage) => {
  /**
   * Makes a room's storage entry.
   *
   * @param key - The key the value is stored under.
   * @param makeDefault - Returns the entry's default value. This is a function so any call would return a new array or object.
   * @returns The entry.
   */
  const entry = <T>(key: string, makeDefault: () => T): Entry<T> => ({
    get: async () => (await storage.get<T>(key)) ?? makeDefault(),
    set: (value) => storage.put(key, value),
    remove: async () => {
      await storage.delete(key);
    },
  });

  return {
    /** If the room was made by `POST /rooms`. */
    created: entry<boolean>("created", () => false),

    /** The tokens of the players in the room, in join order. */
    tokens: entry<string[]>("tokens", () => []),

    /** The sides each player has taken, by token. */
    sides: entry<Sides>("sides", () => ({})),

    /** If the player who goes first alternates between matches. */
    rules: entry<RoomRules>("rules", () => ({
      alternate: DEFAULT_ALTERNATE,
      turnSeconds: TURN_SECONDS,
      bombs: DEFAULT_BOMBS,
      wildcards: DEFAULT_WILDCARDS,
      wordPenalty: DEFAULT_WORD_PENALTY,
    })),

    game: entry<StoredGame | null>("game", () => null),

    /** Removes everything in the room's storage. */
    clear: () => storage.deleteAll(),
  };
};
