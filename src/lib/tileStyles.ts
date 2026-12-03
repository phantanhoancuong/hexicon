import type { Player, TileStatus } from "@/types/HexTile";

/** Tile colors by owner or state. */
export const STATUS_CLASS: Record<TileStatus, string> = {
  uninitialized: "bg-tile-uninitialized text-transparent",
  neutral: "bg-tile-neutral text-tile-neutral-foreground",
  1: "bg-player-1 text-player-1-foreground",
  2: "bg-player-2 text-player-2-foreground",
};

export const BOMB_CLASS = "bg-tile-bomb text-tile-bomb-foreground";

export const HIDDEN_BOMB_CLASS = "bg-foreground/30 text-transparent";

/** Selected tiles that would be captured, in the current player's color. */
export const CAPTURABLE_CLASS: Record<Player, string> = {
  1: "bg-player-1-soft text-slate-900",
  2: "bg-player-2-soft text-slate-900",
};

/** Selected tiles that would not be captured. */
export const SELECTED_CLASS = "bg-slate-400 text-slate-900";

/** Enemy tiles that would turn `neutral` if the move is played. */
export const THREATENED_CLASS: Record<Player, string> = {
  1: "bg-player-1-soft text-slate-900",
  2: "bg-player-2-soft text-slate-900",
};

/** A player's solid color, used for the marker in `PlayerTag` and the winner marker in `GameResult`. */
export const PLAYER_TAG_CLASS: Record<Player, string> = {
  1: "bg-player-1 text-player-1-foreground",
  2: "bg-player-2 text-player-2-foreground",
};
