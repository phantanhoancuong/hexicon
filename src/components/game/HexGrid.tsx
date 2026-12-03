import HexTile from "@/components/game/HexTile";

import { coordToKey } from "@/game/hex";

import {
  BOMB_CLASS,
  CAPTURABLE_CLASS,
  HIDDEN_BOMB_CLASS,
  SELECTED_CLASS,
  STATUS_CLASS,
  THREATENED_CLASS,
} from "@/lib/tileStyles";

import {
  HexCoord,
  HexTileData,
  Highlight,
  Player,
  TileStatus,
} from "@/types/HexTile";

/** Horizontal overlap between neighboring columns, so flat-top hexes interlock. */
const HEX_OVERLAP = "calc(var(--hex-w) / -4)";

type HexGridProps = {
  grid: HexTileData[][];
  selectedKeys: Set<string>;
  /** Subset of `selectedKeys` that would be captured on submit. */
  capturableKeys: Set<string>;
  currentPlayer: Player;
  /** Keys of the enemy tiles that would turn `neutral` on submit. */
  neutralizedKeys: Set<string>;
  tileClassName?: (key: string) => string;
  gameOver?: boolean;
  onSelect: (coord: HexCoord) => void;
};

const getHighlight = (
  key: string,
  selectedKeys: Set<string>,
  capturableKeys: Set<string>,
): Highlight => {
  if (!selectedKeys.has(key)) return "none";
  return capturableKeys.has(key) ? "capturable" : "selected";
};

/** Picks the color classes for a tile, by highlight first, then the bomb, and then by owner. */
const getColorClass = (
  status: TileStatus,
  highlight: Highlight,
  player: Player,
  isNeutralized: boolean,
  isBomb: boolean | undefined,
): string => {
  if (highlight === "capturable") return CAPTURABLE_CLASS[player];
  if (highlight === "selected") return SELECTED_CLASS;
  if (isBomb)
    return status === "uninitialized" ? HIDDEN_BOMB_CLASS : BOMB_CLASS;
  if (isNeutralized && typeof status === "number")
    return THREATENED_CLASS[status];
  return STATUS_CLASS[status];
};

export default function HexGrid({
  grid,
  selectedKeys,
  capturableKeys,
  currentPlayer,
  neutralizedKeys,
  tileClassName,
  gameOver,
  onSelect,
}: HexGridProps) {
  return (
    <div className="@container-size my-auto flex aspect-[5.5/6.06] min-h-0 w-full shrink items-center justify-center">
      <div className="flex flex-row items-center justify-center gap-0.5 hex-vars">
        {grid.map((column, columnIndex) => (
          <div
            className="flex flex-col gap-0.5"
            key={columnIndex}
            style={{ marginLeft: columnIndex > 0 ? HEX_OVERLAP : 0 }}
          >
            {column.map((tile) => {
              const key = coordToKey(tile.coord);
              const highlight = getHighlight(key, selectedKeys, capturableKeys);
              return (
                <HexTile
                  key={key}
                  tile={tile}
                  colorClass={`${getColorClass(
                    tile.status,
                    highlight,
                    currentPlayer,
                    neutralizedKeys.has(key),
                    tile.isBomb,
                  )} ${tileClassName?.(key) ?? ""}`}
                  disabled={gameOver}
                  onSelect={onSelect}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
