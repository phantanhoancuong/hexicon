import { HEX_CLIP } from "@/components/game/HexTile";
import { Icon } from "@/components/ui";

import { Perspective, playerName } from "@/client/game/perspective";

import { crown } from "@/icons";
import { PLAYER_TAG_CLASS } from "@/client/game/styles";

import { Player } from "@/shared/game/types";

type PlayerTagProps = {
  player: Player;
  isActive: boolean;
  wins: number;
  perspective?: Perspective;
};

const UNDERLINE_CLASS: Record<Player, string> = {
  1: "bg-player-1",
  2: "bg-player-2",
};

/** A player's name and win count. */
export default function PlayerTag({
  player,
  isActive,
  wins,
  perspective,
}: PlayerTagProps) {
  const winsLabel = `${wins} ${wins === 1 ? "win" : "wins"}`;

  return (
    <div
      className={`relative flex min-w-0 items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-3 ${player === 2 ? "flex-row-reverse text-right" : ""}`}
      aria-current={isActive ? "true" : undefined}
    >
      <span
        aria-hidden
        className={`flex aspect-[2/1.732] h-3 shrink-0 items-center justify-center sm:h-9 ${PLAYER_TAG_CLASS[player]}`}
        style={{ clipPath: HEX_CLIP }}
      >
        <Icon src={crown} className="hidden size-4 sm:block" />
      </span>
      <div className="flex min-w-0 flex-col">
        <span
          className={`truncate text-sm font-semibold transition-colors sm:text-base ${isActive ? "text-foreground" : "text-muted-foreground"}`}
        >
          {playerName(player, perspective)}
        </span>
        <span className="text-xs text-muted-foreground">{winsLabel}</span>
      </div>
      <span
        aria-hidden
        className={`absolute inset-x-0 bottom-0 h-0.5 transition-colors ${isActive ? UNDERLINE_CLASS[player] : "bg-transparent"}`}
      />
    </div>
  );
}
