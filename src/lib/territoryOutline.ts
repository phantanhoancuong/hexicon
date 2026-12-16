import { NEIGHBOR_OFFSETS } from "@/game/constants";
import { getTerritoryEdges } from "@/game/hex";

import type { HexTileData, Player } from "@/types/HexTile";

export type Lattice = {
  x: number;
  y: number;
  stepX: number;
  stepY: number;
};

type Point = { x: number; y: number };

type Segment = { from: Point; to: Point; used: boolean };

export type TerritoryPath = {
  player: Player;
  d: string;
};

const EDGE_CORNERS = [
  [0, 1],
  [5, 0],
  [4, 5],
  [3, 4],
  [2, 3],
  [1, 2],
] as const;

const keyOf = ({ x, y }: Point): string => `${x.toFixed(2)},${y.toFixed(2)}`;

const formatPoint = ({ x, y }: Point): string =>
  `${x.toFixed(2)} ${y.toFixed(2)}`;

export const getTerritoryPaths = (
  grid: HexTileData[][],
  lattice: Lattice,
): TerritoryPath[] => {
  const halfWidth = lattice.stepX / 1.5;
  const halfHeight = lattice.stepY / 2;

  const segments: Record<Player, Segment[]> = { 1: [], 2: [] };

  for (const column of grid) {
    for (const tile of column) {
      const edges = getTerritoryEdges(grid, tile);
      if (edges === undefined || typeof tile.status !== "number") continue;

      const { q, r } = tile.coord;
      const center = {
        x: lattice.x + q * lattice.stepX,
        y: lattice.y + (r + q / 2) * lattice.stepY,
      };
      const corners: Point[] = [
        { x: center.x + halfWidth, y: center.y },
        { x: center.x + halfWidth / 2, y: center.y + halfHeight },
        { x: center.x - halfWidth / 2, y: center.y + halfHeight },
        { x: center.x - halfWidth, y: center.y },
        { x: center.x - halfWidth / 2, y: center.y - halfHeight },
        { x: center.x + halfWidth / 2, y: center.y - halfHeight },
      ];

      NEIGHBOR_OFFSETS.forEach((_, index) => {
        if (!edges[index]) return;
        const [from, to] = EDGE_CORNERS[index];
        segments[tile.status as Player].push({
          from: corners[from],
          to: corners[to],
          used: false,
        });
      });
    }
  }

  const paths: TerritoryPath[] = [];

  for (const player of [1, 2] as const) {
    const startingAt = new Map<string, Segment[]>();
    for (const segment of segments[player]) {
      const key = keyOf(segment.from);
      startingAt.set(key, [...(startingAt.get(key) ?? []), segment]);
    }

    for (const first of segments[player]) {
      if (first.used) continue;

      let d = `M${formatPoint(first.from)}`;
      let current: Segment | undefined = first;
      while (current !== undefined) {
        current.used = true;
        d += `L${formatPoint(current.to)}`;
        current = startingAt.get(keyOf(current.to))?.find(({ used }) => !used);
      }
      paths.push({ player, d: `${d}Z` });
    }
  }

  return paths;
};
