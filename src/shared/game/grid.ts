import {
  CAPITAL_COORDS,
  COLUMN_HEIGHTS,
  coordToKey,
  getNeighbors,
  getTile,
  hexDistance,
  keyToCoord,
  setTile,
} from "@/shared/game/hex";
import { LETTER_COUNTS, pickRandomLetter } from "@/shared/game/letters";
import {
  BOMB_BALANCE,
  BOMB_CAPITAL_BUFFER,
  BOMB_RADIUS,
  BOMB_REACH,
  WILDCARD,
  WILDCARD_BALANCE,
} from "@/shared/game/options";
import { HexCoord, HexTileData, Player, PLAYERS } from "@/shared/game/types";

import { Dictionary } from "@/shared/game/dictionary";

export type SubmitResult = {
  grid: HexTileData[][];
  extraTurn: boolean;
  lostCapitalPlayers: Set<Player>;
  bombCleared: number | null;
  wildcardCaptured: boolean;
  lostTiles: Record<Player, number>;
};

export type GameOutcome = { over: false } | { over: true; winner: Player };

/**
 * Finds whose turn follows a player's.
 *
 * @param player - The player who just moved.
 * @returns The next player in turn order.
 */
export const nextPlayer = (player: Player): Player =>
  PLAYERS[(PLAYERS.indexOf(player) + 1) % PLAYERS.length];

/**
 * Whether a tile can be part of a selection. Only `neutral` tiles can be selected.
 *
 * @param tile - The tile to check.
 * @returns `true` if the tile can be selected.
 */
export const isSelectable = (tile: HexTileData): boolean =>
  tile.status === "neutral";

/** Whether a tile is suited to get a random letter when letters are dealt (`neutral` tile and not a wildcard). */
const isDealt = (tile: HexTileData): boolean =>
  isSelectable(tile) && !tile.isWildcard;

/**
 * Assigns every neutral tile a new random letter. Guarantees at least a valid word can be formed.
 *
 * @param grid - Current hex grid state.
 * @param dictionary - Used to plant a word in the dealt letters.
 * @returns A new grid. Tiles that are not `neutral` are unmodified.
 */
export const dealNeutral = (
  grid: HexTileData[][],
  dictionary: Dictionary,
): HexTileData[][] => {
  const count = grid.reduce(
    (total, column) => total + column.filter(isDealt).length,
    0,
  );
  const letters = dictionary.dealLetters(count);

  let next = 0;
  return grid.map((column) =>
    column.map((tile) =>
      isDealt(tile) ? { ...tile, character: letters[next++] } : tile,
    ),
  );
};

/**
 * Whether the selectable tiles can spell at least one word.
 *
 * @param grid - Current hex grid state.
 * @param dictionary - The dictionary to check against.
 * @returns `true` if some word can be spelt from the neutral tiles.
 */
const hasPlayableWord = (
  grid: HexTileData[][],
  dictionary: Dictionary,
): boolean =>
  dictionary.canSpellFrom(
    grid
      .flat()
      .filter(isSelectable)
      .map((tile) => tile.character)
      .join(""),
  );

/**
 * Makes sure a word can be spelt, dealing new letters otherwise.
 *
 * @param grid - Current hex grid state.
 * @param dictionary - The dictionary to check against.
 * @returns The same grid if it is playable, otherwise a grid with new neutral letters.
 */
export const ensurePlayable = (
  grid: HexTileData[][],
  dictionary: Dictionary,
): HexTileData[][] =>
  hasPlayableWord(grid, dictionary) ? grid : dealNeutral(grid, dictionary);

/**
 * Creates the starting grid: every tile is `uninitialized` except each player's capital (owned by that player) and the capital's neighbors (`neutral`).
 *
 * @returns A starting grid (no assigned letters).
 */
export const initHexGrid = (): HexTileData[][] => {
  const grid = COLUMN_HEIGHTS.map((height, column) =>
    Array.from({ length: height }, (_, i): HexTileData => ({
      coord: { q: column, r: i - Math.ceil(column / 2) },
      character: "",
      status: "uninitialized",
      isCapital: false,
    })),
  );

  const placeCapital = (coord: HexCoord, player: Player) => {
    setTile(grid, coord, { isCapital: true, status: player });
    for (const neighbor of getNeighbors(grid, coord)) {
      if (getTile(grid, neighbor)!.status === "uninitialized")
        setTile(grid, neighbor, { status: "neutral" });
    }
  };

  for (const player of PLAYERS) placeCapital(CAPITAL_COORDS[player], player);

  return grid;
};

/**
 * Finds which selected tiles would be captured.
 *
 * Selected tiles form islands (connected through neighbors). An island is considered capturable if one of its tiles touches `player`'s territory.
 *
 * All tiles within a capturable island become capturable regardless of whether they touch `player`'s territory directly.
 *
 * @param grid - Current hex grid state.
 * @param selectedKeys - Keys of the tiles the player picked.
 * @param player - The player making the move.
 * @returns Keys of the selected tiles belonging to a capturable island.
 */
export const getCapturableKeys = (
  grid: HexTileData[][],
  selectedKeys: Set<string>,
  player: Player,
): Set<string> => {
  const visitedKeys = new Set<string>();
  const capturableKeys = new Set<string>();

  for (const selectedKey of selectedKeys) {
    if (visitedKeys.has(selectedKey)) continue;

    const stack: string[] = [selectedKey];
    const island: string[] = [];
    let touchesPlayer = false;
    visitedKeys.add(selectedKey);

    while (stack.length > 0) {
      const currentKey = stack.pop()!;
      island.push(currentKey);

      for (const neighbor of getNeighbors(grid, keyToCoord(currentKey))) {
        if (getTile(grid, neighbor)!.status === player) touchesPlayer = true;

        const neighborKey = coordToKey(neighbor);
        if (visitedKeys.has(neighborKey) || !selectedKeys.has(neighborKey)) {
          continue;
        }

        visitedKeys.add(neighborKey);
        stack.push(neighborKey);
      }
    }

    if (touchesPlayer) island.forEach((key) => capturableKeys.add(key));
  }

  return capturableKeys;
};

/**
 * Finds the tiles that a capture would turn neutral: tiles next to a captured tile that belong to another player or are `uninitialized`.
 *
 * @param grid - Current hex grid state.
 * @param capturableKeys - Keys of the tiles being captured.
 * @param player - The player making the move.
 * @returns Keys of the tiles that would become `neutral`.
 */
export const getNeutralizedKeys = (
  grid: HexTileData[][],
  capturableKeys: Set<string>,
  player: Player,
): Set<string> => {
  const keys = new Set<string>();

  for (const capturableKey of capturableKeys) {
    for (const neighbor of getNeighbors(grid, keyToCoord(capturableKey))) {
      const neighborKey = coordToKey(neighbor);
      if (capturableKeys.has(neighborKey)) continue;

      const { status } = getTile(grid, neighbor)!;
      if (status !== player && status !== "neutral") keys.add(neighborKey);
    }
  }

  return keys;
};

/**
 * Finds the tiles a captured bomb would turn neutral: the tiles of other players within {@link BOMB_RADIUS} tiles of the bomb.
 *
 * @param grid - Current hex grid state.
 * @param center - Where the bomb is.
 * @param player - The player who captured the bomb (their own tiles are not affected).
 * @returns Keys of the tiles that would become `neutral`.
 */
const getBlastKeys = (
  grid: HexTileData[][],
  center: HexCoord,
  player: Player,
): Set<string> =>
  new Set(
    grid
      .flat()
      .filter(
        (tile) =>
          typeof tile.status === "number" &&
          tile.status !== player &&
          hexDistance(center, tile.coord) <= BOMB_RADIUS,
      )
      .map((tile) => coordToKey(tile.coord)),
  );

/**
 * Finds the bomb tile among the tiles being captured.
 *
 * @param grid - Current hex grid state.
 * @param capturableKeys - Keys of the tiles being captured.
 * @returns The key of the bomb tile, or `undefined` if the capture does not include it.
 */
const findCapturedBomb = (
  grid: HexTileData[][],
  capturableKeys: Set<string>,
): string | undefined =>
  [...capturableKeys].find((key) => getTile(grid, keyToCoord(key))!.isBomb);

/**
 * Finds the tiles that a capture would turn neutral by exploding the bomb. Nothing explodes if the bomb is not among the captured tiles.
 *
 * @param grid - Current hex grid state.
 * @param capturableKeys - Keys of the tiles being captured.
 * @param player - The player making the move.
 * @returns Keys of the tiles that would become `neutral`.
 */
export const getBombBlastKeys = (
  grid: HexTileData[][],
  capturableKeys: Set<string>,
  player: Player,
): Set<string> => {
  const bombKey = findCapturedBomb(grid, capturableKeys);

  return bombKey === undefined
    ? new Set<string>()
    : getBlastKeys(grid, keyToCoord(bombKey), player);
};

/**
 * Finds the wildcard tile among the captured tiles.
 *
 * @param grid - Current hex grid state.
 * @param capturableKeys - Keys of the tiles being captured.
 * @returns The key of the wildcard tile, or `undefined` if the wildcard wasn't captured.
 */
const findCapturedWildcard = (
  grid: HexTileData[][],
  capturableKeys: Set<string>,
): string | undefined =>
  [...capturableKeys].find((key) => getTile(grid, keyToCoord(key))!.isWildcard);

/**
 * Applies a submitted move to a copy of the grid.
 *
 * Captured tiles go to `player`. Enemy and uninitialized tiles next to a captured tile become `neutral` with a new letter assigned. Selected tile but are not capturable also get a new letter assigned.
 *
 * If a captured tile is the bomb, the bomb explodes: the tiles of other players within {@link BOMB_RADIUS} tiles of it also become `neutral`.
 *
 * @param grid - Current hex grid state.
 * @param selectedKeys - Keys of the tiles the player picked.
 * @param capturableKeys - Subset of `selectedKeys` connected to the `player`'s territory.
 * @param player - The player making the move.
 * @returns The new grid, if the move earns an extra turn (a capital was captured), which players lost a capital,
 * how many tiles the bomb cleared (`null` if no bomb exploded), whether the wildcard was captured, and how many tiles each player lost.
 */
export const resolveSubmit = (
  grid: HexTileData[][],
  selectedKeys: Set<string>,
  capturableKeys: Set<string>,
  player: Player,
): SubmitResult => {
  const newGrid = grid.map((column) => [...column]);
  const lostCapitalPlayers = new Set<Player>();
  const lostTiles: Record<Player, number> = { 1: 0, 2: 0 };

  const bombKey = findCapturedBomb(grid, capturableKeys);
  const blastKeys = getBombBlastKeys(grid, capturableKeys, player);
  const neutralizedKeys = new Set([
    ...getNeutralizedKeys(grid, capturableKeys, player),
    ...blastKeys,
  ]);

  for (const key of neutralizedKeys) {
    const coord = keyToCoord(key);
    const tile = getTile(grid, coord)!;
    if (typeof tile.status === "number") {
      lostTiles[tile.status] += 1;
      if (tile.isCapital) lostCapitalPlayers.add(tile.status);
    }
    setTile(newGrid, coord, {
      status: "neutral",
      character: pickRandomLetter(),
      isCapital: false,
    });
  }

  for (const key of capturableKeys) {
    setTile(newGrid, keyToCoord(key), {
      status: player,
      character: "",
      isBomb: false,
      isWildcard: false,
    });
  }

  for (const key of selectedKeys) {
    if (capturableKeys.has(key)) continue;

    const coord = keyToCoord(key);
    if (getTile(grid, coord)!.isWildcard) continue;
    setTile(newGrid, coord, { character: pickRandomLetter() });
  }

  return {
    grid: newGrid,
    extraTurn: lostCapitalPlayers.size > 0,
    lostCapitalPlayers,
    bombCleared: bombKey === undefined ? null : blastKeys.size,
    wildcardCaptured: findCapturedWildcard(grid, capturableKeys) !== undefined,
    lostTiles,
  };
};

/** Smallest distance from `from` to any of the target tiles (`Infinity` if none). */
const minDistance = (from: HexCoord, targets: HexTileData[]): number =>
  targets.reduce(
    (min, target) => Math.min(min, hexDistance(from, target.coord)),
    Infinity,
  );

/**
 * Picks the safest tile for a player's new capital.
 *
 * A capital is lost when a tile next to it is captured.
 *
 * So a simple heuristics is used: The tile deepest inside the `player`'s territory, farthest from any tile that they don't own is probably the safest one.
 *
 * Ties go to the tile farthest from enemy tiles, then go to the first tile found.
 *
 * @param grid - Current hex grid state.
 * @param player - The player who needs a capital.
 * @returns The chosen coordinate, or `null` if the player lost all of their tiles.
 */
const findCapitalSite = (
  grid: HexTileData[][],
  player: Player,
): HexCoord | null => {
  const owned: HexTileData[] = [];
  const notOwned: HexTileData[] = [];
  const enemies: HexTileData[] = [];

  for (const column of grid) {
    for (const tile of column) {
      if (tile.status === player) owned.push(tile);
      else {
        notOwned.push(tile);
        if (typeof tile.status === "number") enemies.push(tile);
      }
    }
  }

  let best: HexCoord | null = null;
  let bestDepth = -Infinity;
  let bestEnemyDistance = -Infinity;

  for (const tile of owned) {
    const depth = minDistance(tile.coord, notOwned);
    const enemyDistance = minDistance(tile.coord, enemies);

    if (
      depth > bestDepth ||
      (depth === bestDepth && enemyDistance > bestEnemyDistance)
    ) {
      best = tile.coord;
      bestDepth = depth;
      bestEnemyDistance = enemyDistance;
    }
  }

  return best;
};

/**
 * Gives a player a new capital on their safest tile {@link findCapitalSite}.
 *
 * @param grid - Current hex grid state.
 * @param player - The player who lost their capital.
 * @returns A copy of the grid with a new capital set, or the same grid if `player` lost all their tiles.
 */
export const reformCapital = (
  grid: HexTileData[][],
  player: Player,
): HexTileData[][] => {
  const site = findCapitalSite(grid, player);
  if (site === null) return grid;

  const newGrid = grid.map((column) => [...column]);
  setTile(newGrid, site, { isCapital: true });
  return newGrid;
};

/**
 * Places the bomb on a free tile that is fair to both players. A free tile is a `neutral` or `uninitialized` tile.
 *
 * Tiles within {@link BOMB_CAPITAL_BUFFER} tiles of a capital are left out, unless no tile is farther away. Then:
 * 1. Keep the tiles that are the most even: about as close to one player's land as to the other's (see {@link BOMB_BALANCE}).
 * 2. Keep the tiles at least {@link BOMB_REACH} tiles from the land of the player who moves next, so they cannot take the bomb right away.
 * This is skipped if no tile is that far.
 * 3. Keep the tiles with the rarest letter, so the bomb is harder to use in a word.
 * 4. Of those, keep the ones closest to the players' land, so the bomb is not placed in a corner.
 * 5. Pick one of the remaining tiles at random.
 *
 * @param grid - Current hex grid state.
 * @param nextPlayer - The player who moves next. If omitted, step 2 is skipped.
 * @param random - Returns a number from 0 to 1. Defaults to `Math.random`.
 * @returns A copy of the grid with the bomb set.
 */
export const placeBomb = (
  grid: HexTileData[][],
  nextPlayer?: Player,
  random: () => number = Math.random,
): HexTileData[][] => {
  const tiles = grid.flat();
  const free = tiles.filter(
    (tile) =>
      (tile.status === "neutral" || tile.status === "uninitialized") &&
      !tile.isBomb &&
      !tile.isWildcard,
  );
  const capitals = tiles.filter((tile) => tile.isCapital);
  const awayFromCapitals = free.filter(
    (tile) => minDistance(tile.coord, capitals) > BOMB_CAPITAL_BUFFER,
  );
  const pool = awayFromCapitals.length > 0 ? awayFromCapitals : free;
  if (pool.length === 0) return grid;

  const lands = PLAYERS.map((player) =>
    tiles.filter((tile) => tile.status === player),
  );
  const spots = pool.map((tile) => {
    const distances = lands.map((land) => minDistance(tile.coord, land));
    return {
      tile,
      gap: Math.max(...distances) - Math.min(...distances),
      near: Math.min(...distances),
      reach:
        nextPlayer === undefined
          ? Infinity
          : distances[PLAYERS.indexOf(nextPlayer)],
    };
  });
  const fairest = Math.min(...spots.map((spot) => spot.gap));
  const fair = spots.filter((spot) => spot.gap <= fairest + BOMB_BALANCE);
  const unreached = fair.filter((spot) => spot.reach >= BOMB_REACH);
  const candidates = unreached.length > 0 ? unreached : fair;
  const letterCount = (tile: HexTileData): number =>
    LETTER_COUNTS[tile.character] ?? Infinity;
  const rarest = Math.min(...candidates.map((spot) => letterCount(spot.tile)));
  const hardest = candidates.filter(
    (spot) => letterCount(spot.tile) === rarest,
  );
  const closest = Math.min(...hardest.map((spot) => spot.near));
  const best = hardest.filter((spot) => spot.near === closest);
  const site = best[Math.floor(random() * best.length)].tile;

  const newGrid = grid.map((column) => [...column]);
  setTile(newGrid, site.coord, { isBomb: true });
  return newGrid;
};

/**
 * Places the wildcard on a neutral tile.
 *
 * The chosen tile is picked at random from the tiles that are about as near to one player's land as to the other's (see {@link WILDCARD_BALANCE}).
 *
 * The bomb tile and the current wildcard are skipped. If no tile is even enough, nothing is placed.
 *
 * @param grid - Current hex grid state.
 * @param random - Returns a number from 0 to 1. Defaults to `Math.random`.
 * @returns A copy of the grid with the wildcard set.
 */
export const placeWildcard = (
  grid: HexTileData[][],
  random: () => number = Math.random,
): HexTileData[][] => {
  const tiles = grid.flat();
  const lands = PLAYERS.map((player) =>
    tiles.filter((tile) => tile.status === player),
  );
  if (lands.some((land) => land.length === 0)) return grid;

  const spots = tiles
    .filter((tile) => isSelectable(tile) && !tile.isBomb && !tile.isWildcard)
    .map((tile) => {
      const distances = lands.map((land) => minDistance(tile.coord, land));
      return {
        tile,
        gap: Math.max(...distances) - Math.min(...distances),
      };
    })
    .filter((spot) => spot.gap <= WILDCARD_BALANCE);
  if (spots.length === 0) return grid;

  const site = spots[Math.floor(random() * spots.length)].tile;

  const newGrid = grid.map((column) => [...column]);
  setTile(newGrid, site.coord, { isWildcard: true, character: WILDCARD });
  return newGrid;
};

const ownsAnyTile = (grid: HexTileData[][], player: Player): boolean =>
  grid.some((column) => column.some((tile) => tile.status === player));

/**
 * Decides whether a game is over. It ends when at most one player owns a tile.
 *
 * @param grid - Current hex grid state.
 * @returns `{ over: false} `, or `{ over: true, winner} `.
 */
export const getGameOutcome = (grid: HexTileData[][]): GameOutcome => {
  const alive = PLAYERS.filter((player) => ownsAnyTile(grid, player));
  return alive.length > 1 ? { over: false } : { over: true, winner: alive[0] };
};
