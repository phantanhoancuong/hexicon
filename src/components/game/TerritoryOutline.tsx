"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { coordToKey } from "@/shared/game/hex";

import { TERRITORY_FILL_CLASS } from "@/client/game/styles";
import {
  getTerritoryPaths,
  type Lattice,
} from "@/client/game/territoryOutline";

import type { HexTileData } from "@/shared/game/types";

const STROKE_WIDTH = "clamp(1.5px, calc(var(--hex-w) * 0.045), 3px)";

const measureLattice = (
  container: HTMLElement,
  grid: HexTileData[][],
): Lattice | null => {
  const centerOf = (tile: HexTileData) => {
    const element = container.querySelector<HTMLElement>(
      `[data-key="${coordToKey(tile.coord)}"]`,
    );
    if (element === null) return null;

    return {
      x: element.offsetLeft + element.offsetWidth / 2,
      y: element.offsetTop + element.offsetHeight / 2,
    };
  };

  const firstColumn = grid[0];
  const lastColumn = grid[grid.length - 1];
  if (firstColumn.length < 2 || grid.length < 2) return null;

  const origin = centerOf(firstColumn[0]);
  const below = centerOf(firstColumn[firstColumn.length - 1]);
  const right = centerOf(lastColumn[0]);
  if (origin === null || below === null || right === null) return null;

  return {
    x: origin.x,
    y: origin.y,
    stepX: (right.x - origin.x) / (grid.length - 1),
    stepY: (below.y - origin.y) / (firstColumn.length - 1),
  };
};

export default function TerritoryOutline({
  grid,
  outlined,
}: {
  grid: HexTileData[][];
  outlined: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [lattice, setLattice] = useState<Lattice | null>(null);

  useLayoutEffect(() => {
    const container = svgRef.current?.parentElement;
    if (!container) return;

    const update = () => setLattice(measureLattice(container, grid));
    update();

    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [grid]);

  const paths = lattice === null ? [] : getTerritoryPaths(grid, lattice);

  return (
    <>
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
      >
        {paths.map(({ player, d }, index) => (
          <path key={index} d={d} className={TERRITORY_FILL_CLASS[player]} />
        ))}
      </svg>
      {outlined && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          {paths.map(({ d }, index) => (
            <path
              key={index}
              d={d}
              fill="none"
              className="stroke-foreground"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{ strokeWidth: STROKE_WIDTH }}
            />
          ))}
        </svg>
      )}
    </>
  );
}
