/** The players, in turn order. */
export const PLAYERS = [1, 2] as const;
export type Player = (typeof PLAYERS)[number];

export type TileStatus = "uninitialized" | "neutral" | Player;

export type Highlight = "none" | "selected" | "capturable";

export type HexCoord = {
  q: number;
  r: number;
};

export type HexTileData = {
  coord: HexCoord;
  character: string;
  isCapital: boolean;
  isBomb?: boolean;
  isWildcard?: boolean;
  status: TileStatus;
};

export type GameEvent =
  | { type: "timeout"; player: Player }
  | { type: "pass"; player: Player }
  | { type: "played"; player: Player; word: string; keys: string[] }
  | { type: "capital-captured"; captor: Player; loser: Player }
  | { type: "capital-reformed"; player: Player }
  | { type: "bomb"; player: Player; cleared: number }
  | { type: "wildcard"; player: Player }
  | { type: "invalid-word"; player: Player }
  | { type: "redeal"; reason: "all-passed" | "no-playable-word" };

export type PlayedWord = { player: Player; word: string };

export type GameState = {
  grid: HexTileData[][];
  turn: number;
  currentPlayer: Player;
  starter: Player;
  wins: Record<Player, number>;
  captured: Record<Player, number>;
  lost: Record<Player, number>;
  pendingCapitals: Player[];
  firstPasser: Player | null;
  events: GameEvent[];
  words: PlayedWord[];
  bombs: boolean;
  wildcards: boolean;
  wordPenaltySeconds: number;
  wordHint: boolean;
};

export type PassReason = "timeout" | "pass";

export type Move =
  { type: "submit"; keys: string[] } | { type: "pass"; reason: PassReason };

export type MoveError =
  "game-over" | "empty-selection" | "invalid-tiles" | "invalid-word";

export type MoveResult =
  { ok: true; state: GameState } | { ok: false; reason: MoveError };
