import type { PlayedWord } from "@/types/GameState";
import type { Player } from "@/types/HexTile";

export type WordStats = {
  longest: string | null;
  averageLength: number | null;
};

export const getWordStats = (
  words: PlayedWord[],
  player: Player,
): WordStats => {
  const own = words
    .filter((entry) => entry.player === player)
    .map((entry) => entry.word);

  if (own.length === 0) return { longest: null, averageLength: null };

  const longest = own.reduce((best, word) =>
    word.length > best.length ? word : best,
  );
  const letters = own.reduce((sum, word) => sum + word.length, 0);

  return { longest, averageLength: letters / own.length };
};
