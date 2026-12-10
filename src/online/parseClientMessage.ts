import { isTurnSeconds } from "@/game/constants";

import { isBoolean, isRecord } from "@/lib/guards";

import { Player } from "@/types/HexTile";
import { ClientMessage } from "@/types/Online";

/** Longest token accepted. */
const MAX_TOKEN_LENGTH = 64;

/** Most tiles a list of keys can have, which is every tile on the board. */
const MAX_WORD_TILES = 45;

/** Longest tile key accepted, as `"q,r"`. */
const MAX_KEY_LENGTH = 16;

/** If a value is a valid side. */
const isSide = (value: unknown): value is Player => value === 1 || value === 2;

/** If a value is a list of tile keys. */
const isKeyList = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.length <= MAX_WORD_TILES &&
  value.every(
    (key) =>
      typeof key === "string" && key.length > 0 && key.length <= MAX_KEY_LENGTH,
  );

/**
 * Reads and validates a message from a client.
 *
 * @param raw - The text received over the socket.
 * @returns The message, or `null` if it is not valid JSON or not a known message.
 */
export const parseClientMessage = (raw: string): ClientMessage | null => {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isRecord(data)) return null;

  switch (data.type) {
    case "join": {
      const { token, alternate, turnSeconds, bombs, wildcards, wordPenalty } =
        data;
      if (alternate !== undefined && !isBoolean(alternate)) return null;
      if (turnSeconds !== undefined && !isTurnSeconds(turnSeconds)) return null;
      if (bombs !== undefined && !isBoolean(bombs)) return null;
      if (wildcards !== undefined && !isBoolean(wildcards)) return null;
      if (wordPenalty !== undefined && !isBoolean(wordPenalty)) return null;

      if (token === null) {
        return {
          type: "join",
          token: null,
          alternate,
          turnSeconds,
          bombs,
          wildcards,
          wordPenalty,
        };
      }
      if (
        typeof token === "string" &&
        token.length > 0 &&
        token.length <= MAX_TOKEN_LENGTH
      ) {
        return {
          type: "join",
          token,
          alternate,
          turnSeconds,
          bombs,
          wildcards,
          wordPenalty,
        };
      }
      return null;
    }
    case "choose-side": {
      const { side } = data;
      if (side === null || isSide(side)) return { type: "choose-side", side };
      return null;
    }
    case "set-alternate": {
      const { alternate } = data;
      if (isBoolean(alternate)) return { type: "set-alternate", alternate };
      return null;
    }
    case "set-turn-seconds": {
      const { turnSeconds } = data;
      if (isTurnSeconds(turnSeconds))
        return { type: "set-turn-seconds", turnSeconds };
      return null;
    }
    case "set-bombs": {
      const { bombs } = data;
      if (isBoolean(bombs)) return { type: "set-bombs", bombs };
      return null;
    }
    case "set-wildcards": {
      const { wildcards } = data;
      if (isBoolean(wildcards)) return { type: "set-wildcards", wildcards };
      return null;
    }
    case "set-word-penalty": {
      const { wordPenalty } = data;
      if (isBoolean(wordPenalty))
        return { type: "set-word-penalty", wordPenalty };
      return null;
    }
    case "set-ready": {
      const { ready } = data;
      if (isBoolean(ready)) return { type: "set-ready", ready };
      return null;
    }
    case "leave":
      return { type: "leave" };
    case "submit": {
      const { keys } = data;
      if (isKeyList(keys)) return { type: "submit", keys };
      return null;
    }
    case "select": {
      const { keys } = data;
      if (isKeyList(keys)) return { type: "select", keys };
      return null;
    }
    default:
      return null;
  }
};
