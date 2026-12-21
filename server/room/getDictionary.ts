import commonText from "@public/dictionary/common.txt";
import uncommonText from "@public/dictionary/uncommon.txt";

import { createDictionary, Dictionary } from "@/shared/game/dictionary";

/** The built dictionary. */
let cached: Dictionary | null = null;

/**
 * Builds the dictionary from the word lists.
 *
 * @returns The cached dictionary.
 */
export const getDictionary = (): Dictionary => {
  cached ??= createDictionary(commonText.split("\n"), uncommonText.split("\n"));
  return cached;
};
