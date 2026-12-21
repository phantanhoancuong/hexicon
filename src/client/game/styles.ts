import type { Player, TileStatus } from "@/shared/game/types";

/** Tile colors by owner or state. */
export const STATUS_CLASS: Record<TileStatus, string> = {
  uninitialized: "bg-tile-uninitialized text-transparent",
  neutral: "bg-tile-neutral text-tile-neutral-foreground",
  1: "bg-player-1 text-player-1-foreground",
  2: "bg-player-2 text-player-2-foreground",
};

/** Unselected wildcard tile. */
export const WILDCARD_CLASS = "bg-tile-wildcard text-white";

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

/** The area inside a player's territory. */
export const TERRITORY_FILL_CLASS: Record<Player, string> = {
  1: "fill-player-1-soft",
  2: "fill-player-2-soft",
};

/** A player's solid color, used for the marker in `PlayerTag` and the winner marker in `GameResult`. */
export const PLAYER_TAG_CLASS: Record<Player, string> = {
  1: "bg-player-1 text-player-1-foreground",
  2: "bg-player-2 text-player-2-foreground",
};

const BASE_CLASS =
  "animate-[notice-pop_0.3s_ease-out] text-center font-sans text-sm leading-5 font-semibold motion-reduce:[animation-duration:0s]";

export const NOTICE_CLASS = `${BASE_CLASS} rounded-xl border border-foreground/10 bg-card text-foreground`;

export const COACH_CLASS = `${BASE_CLASS} rounded-2xl bg-foreground text-background ring-2 ring-accent`;
