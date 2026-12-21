"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/ui";

import { coordToKey } from "@/shared/game/hex";

import { crown, explosion } from "@/icons";

import { HexCoord, HexTileData } from "@/shared/game/types";

const HEX_WIDTH = "var(--hex-w)";

const HEX_HEIGHT_RATIO = Math.sqrt(3) / 2;

const HEX_HEIGHT = `calc(var(--hex-w) * ${HEX_HEIGHT_RATIO})`;

/** How round the corners of a hexagon are, as a percentage of its width. */
const CORNER_RADIUS = 0.05;

/** Points on each rounded corner. */
const CORNER_STEPS = 5;

/**
 * Builds the `clip-path` of a flat-top hexagon with rounded corners.
 *
 * CSS cannot round the corners of a polygon, so each corner is replaced by points along an arc. The points are in percent, so the shape scales with the tile.
 *
 * @returns A `polygon()` value.
 */
const roundedHexClip = (): string => {
  const height = HEX_HEIGHT_RATIO;
  const corners = [
    [0.25, 0],
    [0.75, 0],
    [1, height / 2],
    [0.75, height],
    [0.25, height],
    [0, height / 2],
  ];
  const tangent = CORNER_RADIUS / Math.sqrt(3);
  const points: string[] = [];

  corners.forEach(([x, y], i) => {
    const [px, py] = corners[(i + 5) % 6];
    const [nx, ny] = corners[(i + 1) % 6];
    const toward = (tx: number, ty: number): number[] => {
      const length = Math.hypot(tx - x, ty - y);
      return [(tx - x) / length, (ty - y) / length];
    };
    const [ax, ay] = toward(px, py);
    const [bx, by] = toward(nx, ny);
    const middle = Math.hypot(ax + bx, ay + by);
    const centerDistance = CORNER_RADIUS / Math.sin(Math.PI / 3);
    const cx = x + ((ax + bx) / middle) * centerDistance;
    const cy = y + ((ay + by) / middle) * centerDistance;

    const start = Math.atan2(y + ay * tangent - cy, x + ax * tangent - cx);
    let sweep =
      Math.atan2(y + by * tangent - cy, x + bx * tangent - cx) - start;
    if (sweep > Math.PI) sweep -= 2 * Math.PI;
    if (sweep < -Math.PI) sweep += 2 * Math.PI;

    for (let step = 0; step <= CORNER_STEPS; step++) {
      const angle = start + (sweep * step) / CORNER_STEPS;
      const pointX = ((cx + CORNER_RADIUS * Math.cos(angle)) * 100).toFixed(2);
      const pointY = (
        ((cy + CORNER_RADIUS * Math.sin(angle)) / height) *
        100
      ).toFixed(2);
      points.push(`${pointX}% ${pointY}%`);
    }
  });

  return `polygon(${points.join(", ")})`;
};

export const HEX_CLIP = roundedHexClip();

/** Capitals show a crown icon, neutral tiles show a letter,  owned and unintialized tiles are blank. */
const getLabel = (tile: HexTileData): ReactNode => {
  if (tile.isCapital) {
    return <Icon src={crown} className="h-1/2 w-1/2" alt="" />;
  }

  if (tile.status === "neutral") return tile.character;
  return "";
};

const getAriaLabel = (tile: HexTileData): string | undefined => {
  if (tile.isCapital) return `Player ${tile.status} capital`;
  if (tile.isBomb) return `Bomb ${tile.character}`.trim();
  if (tile.isWildcard) return "Wildcard";
  return undefined;
};

type BombProps = {
  colorClass: string;
  children: ReactNode;
};

function Bomb({ colorClass, children }: BombProps) {
  return (
    <span
      className={`${colorClass} flex aspect-square w-full shrink-0 items-center justify-center`}
      style={{ mask: `url("${explosion.src}") no-repeat center / contain` }}
    >
      {children}
    </span>
  );
}

type HexTileProps = {
  tile: HexTileData;
  /** Tailwind classes for the tile's background and text color. */
  colorClass: string;
  disabled?: boolean;
  /** Called with the tile's coordinate when it is clicked. */
  onSelect: (coord: HexCoord) => void;
};

/** One clickable hexagon tile on the grid. */
export default function HexTile({
  tile,
  colorClass,
  disabled,
  onSelect,
}: HexTileProps) {
  return (
    <button
      className={`${tile.isBomb ? "" : colorClass} ${tile.status === "neutral" ? `enabled:cursor-pointer` : ``} flex items-center justify-center transition select-none`}
      style={{
        width: HEX_WIDTH,
        height: HEX_HEIGHT,
        clipPath: tile.isBomb ? undefined : HEX_CLIP,
        fontSize: "calc(var(--hex-w) * 0.4)",
      }}
      data-key={coordToKey(tile.coord)}
      disabled={disabled}
      onClick={() => onSelect(tile.coord)}
      aria-label={getAriaLabel(tile)}
    >
      {tile.isBomb ? (
        <Bomb colorClass={colorClass}>{getLabel(tile)}</Bomb>
      ) : (
        getLabel(tile)
      )}
    </button>
  );
}
