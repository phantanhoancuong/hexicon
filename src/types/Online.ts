import { TurnSeconds } from "@/game/constants";

import { GameState } from "@/types/GameState";
import { Player } from "@/types/HexTile";

export type PlayerInfo = {
  /** `false` while the player is disconnected from the game room. */
  connected: boolean;
  /** The side the player has taken, or `null` if they have not set one. */
  side: Player | null;
  /** If the player is ready to start. */
  ready: boolean;
};

/** Player's requests to the server. */
export type ClientMessage =
  /**
   * First message after connecting.
   *
   * `token` is `token` from `"welcome" ServerMessage`. It identifies the player when they try to reconnect.
   * If the token matches a player in the room, they are let back in as that player.
   */
  | {
      type: "join";
      token: string | null;
      alternate?: boolean;
      turnSeconds?: TurnSeconds;
      bombs?: boolean;
      wildcards?: boolean;
      wordPenalty?: boolean;
    }
  /** The player selects a side, or unselects a side (`null`). */
  | { type: "choose-side"; side: Player | null }
  /** The player is marked to be ready to play. */
  | { type: "set-ready"; ready: boolean }
  /**
   * The player sets whether the player who goes first alternates between matches.
   *
   * This setting is applied to the entire room.
   */
  | { type: "set-alternate"; alternate: boolean }
  /**
   * The player sets the time a turn lasts.
   *
   * This setting is applied to the entire room.
   */
  | { type: "set-turn-seconds"; turnSeconds: TurnSeconds }
  /**
   * The player sets whether the game has a bomb tile.
   *
   * This setting is applied to the entire room.
   */
  | { type: "set-bombs"; bombs: boolean }
  /**
   * The player sets whether the game has a wildcard tile.
   *
   * This setting is applied to the entire room.
   */
  | { type: "set-wildcards"; wildcards: boolean }
  /**
   * The player sets whether submitting an invalid word is penalized.
   *
   * This setting is applied to the entire room.
   */
  | { type: "set-word-penalty"; wordPenalty: boolean }
  /** The player leaves the room for good. */
  | { type: "leave" }
  /**
   * The player plays a word spelt by the selected tiles.
   *
   * `keys` are the keys of the tiles, in word order.
   */
  | { type: "submit"; keys: string[] }
  /** The player's selected tiles, in the order they were picked, so the opponent can watch them during the player's turn. */
  | { type: "select"; keys: string[] };

export type ServerError =
  /** `join` a game room that hasn't been created. */
  | "room-not-found"
  /** `join` a game room that is already full. */
  | "room-full"
  /** The message could not be understood. */
  | "invalid-message";

export type ServerMessage =
  /**
   * Notifies that the player is in the game room.
   *
   * `token` identifies this player to this game room.
   *
   * The browser stores `token` with the room code, so it can send `join` to reconnect.
   */
  | { type: "welcome"; token: string }
  /**
   * Current state of the room, sent when a player joins, disconnects, or comes back to the room.
   *
   * `inGame` is `true` when a game is being played.
   *
   * `alternate` is `true` if the player who goes first alternates between matches. This setting is shared by both players.
   *
   * `turnSeconds` is how long a turn lasts in seconds.
   *
   * `bombs` is `true` if the game has a bomb tile. This setting is shared by both players.
   *
   * `wildcards` is `true` if the game has a wildcard tile. This setting is shared by both players.
   *
   * `wordPenalty` is `true` if submitting an invalid word is penalized. This setting is shared by both players.
   */
  | {
      type: "room";
      self: PlayerInfo;
      opponent: PlayerInfo | null;
      inGame: boolean;
      alternate: boolean;
      turnSeconds: TurnSeconds;
      bombs: boolean;
      wildcards: boolean;
      wordPenalty: boolean;
    }
  /**
   * Current state of the game, sent when the game starts, after a move, and when a player joins or reconnects during a game.
   *
   * `penalized` is `true` when the current player submitted an invalid word and lost time.
   */
  | {
      type: "game";
      state: GameState;
      you: Player;
      turnEndsInMs: number | null;
      penalized: boolean;
    }
  /** The opponent's selected tiles during their turn. */
  | { type: "selection"; keys: string[] }
  /** The server could not do what the player requested. */
  | { type: "error"; reason: ServerError };
