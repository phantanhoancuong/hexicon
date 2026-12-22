/** English Scrabble tile counts, used as simple letter frequencies. */
export const LETTER_COUNTS: Record<string, number> = {
  A: 9,
  B: 2,
  C: 2,
  D: 4,
  E: 12,
  F: 2,
  G: 3,
  H: 2,
  I: 9,
  J: 1,
  K: 1,
  L: 4,
  M: 2,
  N: 6,
  O: 8,
  P: 2,
  Q: 1,
  R: 6,
  S: 4,
  T: 6,
  U: 4,
  V: 2,
  W: 2,
  X: 1,
  Y: 2,
  Z: 1,
};
export const LETTER_POOL = Object.entries(LETTER_COUNTS)
  .map(([letter, count]) => letter.repeat(count))
  .join("");

/**
 * Picks a random letter on a weighted frequency scale.
 *
 * @returns A single uppercase letter.
 */
export const pickRandomLetter = (): string =>
  LETTER_POOL[Math.floor(Math.random() * LETTER_POOL.length)];

/**
 * Shuffles a list in place (Fisher-Yates).
 *
 * @param items - The list to shuffle. The list is modified.
 * @returns The shuffled original list.
 */
export const shuffle = <T>(items: T[]): T[] => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};
