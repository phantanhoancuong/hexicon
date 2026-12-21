import { HEX_CLIP } from "@/components/game/HexTile";

import { PLAYER_TAG_CLASS } from "@/client/game/styles";

import { Player } from "@/shared/game/types";

type WinPipsProps = {
  player: Player;
  wins: number;
};

const ROW_SIZE = 5;

const MAX_ROWS = 2;

const MAX_PIPS = ROW_SIZE * MAX_ROWS;

const PIP_HEIGHT = 1.25;

/** Width of a pip: height times 2 / sqrt(3). */
const PIP_WIDTH = PIP_HEIGHT * 1.1547;

const PIP_STEP = PIP_WIDTH * 0.75;

const pipOffset = (index: number): { side: number; top: number } => {
  const row = Math.floor(index / ROW_SIZE);
  const column = index % ROW_SIZE;

  return {
    side: column * PIP_STEP,
    top: row * PIP_HEIGHT + (column % 2 === 1 ? PIP_HEIGHT / 2 : 0),
  };
};

export default function WinPips({ player, wins }: WinPipsProps) {
  const pips = Math.min(Math.max(wins, 1), MAX_PIPS);
  const columns = Math.min(pips, ROW_SIZE);
  const rows = Math.ceil(pips / ROW_SIZE);
  const sideProperty = player === 1 ? "left" : "right";

  return (
    <div
      className="relative"
      style={{
        width: `${PIP_WIDTH + (columns - 1) * PIP_STEP}rem`,
        height: `${(rows - 1) * PIP_HEIGHT + (columns > 1 ? PIP_HEIGHT * 1.5 : PIP_HEIGHT)}rem`,
      }}
    >
      <span className="sr-only">{`${wins} ${wins === 1 ? "win" : "wins"}`}</span>
      {Array.from({ length: pips }, (_, index) => {
        const { side, top } = pipOffset(index);
        const isLast = index === pips - 1;

        return (
          <span
            key={index}
            aria-hidden
            className={`absolute flex scale-95 items-center justify-center leading-none font-bold ${wins === 0 ? "bg-foreground/10 text-muted-foreground" : PLAYER_TAG_CLASS[player]} ${wins > 99 ? "text-[8px]" : "text-[11px]"}`}
            style={{
              [sideProperty]: `${side}rem`,
              top: `${top}rem`,
              width: `${PIP_WIDTH}rem`,
              height: `${PIP_HEIGHT}rem`,
              clipPath: HEX_CLIP,
            }}
          >
            {isLast ? wins : null}
          </span>
        );
      })}
    </div>
  );
}
