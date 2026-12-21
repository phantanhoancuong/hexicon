import { isTurnSeconds } from "@/shared/game/options";
import { Player } from "@/shared/game/types";

import { isBoolean, isRecord } from "@/shared/guards";

import { ClientMessage, RoomRules } from "@/shared/online/protocol";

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

const RULE_VALIDATORS: {
  [K in keyof RoomRules]: (value: unknown) => value is RoomRules[K];
} = {
  alternate: isBoolean,
  turnSeconds: isTurnSeconds,
  bombs: isBoolean,
  wildcards: isBoolean,
  wordPenalty: isBoolean,
};

/** Reads the rules a client sent. Rules that are left out are skipped. */
const readRules = (value: unknown): Partial<RoomRules> | null => {
  if (!isRecord(value)) return null;

  const rules: Record<string, unknown> = {};
  for (const [rule, isValid] of Object.entries(RULE_VALIDATORS)) {
    if (value[rule] === undefined) continue;
    if (!isValid(value[rule])) return null;
    rules[rule] = value[rule];
  }
  return rules as Partial<RoomRules>;
};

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
      const { token } = data;
      const rules = readRules(data.rules);
      if (rules === null) return null;

      if (token === null) return { type: "join", token: null, rules };
      if (
        typeof token === "string" &&
        token.length > 0 &&
        token.length <= MAX_TOKEN_LENGTH
      ) {
        return { type: "join", token, rules };
      }
      return null;
    }
    case "choose-side": {
      const { side } = data;
      if (side === null || isSide(side)) return { type: "choose-side", side };
      return null;
    }
    case "set-rule": {
      const rules = readRules(data.rules);
      if (rules === null) return null;
      return { type: "set-rule", rules };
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
