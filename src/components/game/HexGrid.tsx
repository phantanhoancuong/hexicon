import HexTile from "@/components/game/HexTile";
import TerritoryOutline from "@/components/game/TerritoryOutline";

import { coordToKey } from "@/shared/game/hex";

import { useTerritoryOutline } from "@/client/settings/preferences";

import {
  CAPTURABLE_CLASS,
  SELECTED_CLASS,
  STATUS_CLASS,
  THREATENED_CLASS,
  WILDCARD_CLASS,
} from "@/client/game/styles";

import {
  HexCoord,
  HexTileData,
  Highlight,
  Player,
  TileStatus,
} from "@/shared/game/types";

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

/** Picks the color classes for a tile, by highlight first, then by owner. */
const getColorClass = (
  status: TileStatus,
  highlight: Highlight,
  player: Player,
  isNeutralized: boolean,
  isWildcard: boolean,
): string => {
  if (highlight === "capturable") return CAPTURABLE_CLASS[player];
  if (highlight === "selected") return SELECTED_CLASS;
  if (isNeutralized && typeof status === "number")
    return THREATENED_CLASS[status];
  if (isWildcard) return WILDCARD_CLASS;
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
  const [territoryOutline] = useTerritoryOutline();

  return (
    <div className="@container-size my-auto flex aspect-[5.5/6.06] min-h-0 w-full shrink items-center justify-center">
      <div className="relative isolate flex flex-row items-center justify-center gap-0.5 hex-vars">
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
                    Boolean(tile.isWildcard),
                  )} ${tileClassName?.(key) ?? ""}`}
                  disabled={gameOver}
                  onSelect={onSelect}
                />
              );
            })}
          </div>
        ))}
        <TerritoryOutline grid={grid} outlined={territoryOutline} />
      </div>
    </div>
  );
}
