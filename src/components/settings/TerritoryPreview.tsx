import { HEX_CLIP } from "@/components/game/HexTile";
import { Icon } from "@/components/ui";

import { crown } from "@/icons";

import { getTerritoryPaths } from "@/lib/territoryOutline";
import { STATUS_CLASS, TERRITORY_FILL_CLASS } from "@/lib/tileStyles";

import type { HexTileData, TileStatus } from "@/types/HexTile";

const HEX_WIDTH = 2;
const HEX_HEIGHT = HEX_WIDTH * (Math.sqrt(3) / 2);
const COLUMN_STEP = HEX_WIDTH * 0.75;

const GAP = 0.1;
const ROWS = 3;

const COLUMNS: TileStatus[] = [1, 1, "neutral", 2, 2];

const LETTERS = ["A", "B", "C"];

const NEUTRAL_CLASS = "bg-foreground/10 text-foreground";

const WIDTH = (COLUMNS.length - 1) * COLUMN_STEP + HEX_WIDTH;
const HEIGHT = (ROWS + 0.5) * HEX_HEIGHT;

const GRID: HexTileData[][] = COLUMNS.map((status, q) =>
  Array.from({ length: ROWS }, (_, index) => ({
    coord: { q, r: index - Math.ceil(q / 2) },
    character: status === "neutral" ? LETTERS[index] : "",
    isCapital: index === 1 && (q === 0 || q === COLUMNS.length - 1),
    status,
  })),
);

const PATHS = getTerritoryPaths(GRID, {
  x: HEX_WIDTH / 2,
  y: HEX_HEIGHT,
  stepX: COLUMN_STEP,
  stepY: HEX_HEIGHT,
});

type TerritoryPreviewProps = {
  outlined: boolean;
};

export default function TerritoryPreview({ outlined }: TerritoryPreviewProps) {
  return (
    <div
      aria-hidden="true"
      className="relative isolate mb-3"
      style={{ width: `${WIDTH}rem`, height: `${HEIGHT}rem` }}
    >
      {outlined && (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="absolute inset-0 -z-10 size-full overflow-visible"
        >
          {PATHS.map(({ player, d }, index) => (
            <path key={index} d={d} className={TERRITORY_FILL_CLASS[player]} />
          ))}
        </svg>
      )}
      {GRID.flat().map((tile) => {
        const { q, r } = tile.coord;
        const centerX = HEX_WIDTH / 2 + q * COLUMN_STEP;
        const centerY = HEX_HEIGHT + (r + q / 2) * HEX_HEIGHT;

        return (
          <span
            key={`${q},${r}`}
            className={`${tile.status === "neutral" ? NEUTRAL_CLASS : STATUS_CLASS[tile.status]} absolute flex items-center justify-center text-sm`}
            style={{
              width: `${HEX_WIDTH - GAP}rem`,
              height: `${HEX_HEIGHT - GAP}rem`,
              left: `${centerX - (HEX_WIDTH - GAP) / 2}rem`,
              top: `${centerY - (HEX_HEIGHT - GAP) / 2}rem`,
              clipPath: HEX_CLIP,
            }}
          >
            {tile.isCapital ? (
              <Icon src={crown} className="size-5" alt="" />
            ) : (
              tile.character
            )}
          </span>
        );
      })}
      {outlined && (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="absolute inset-0 size-full overflow-visible"
        >
          {PATHS.map(({ d }, index) => (
            <path
              key={index}
              d={d}
              fill="none"
              className="stroke-foreground"
              strokeWidth="1.5px"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      )}
    </div>
  );
}
