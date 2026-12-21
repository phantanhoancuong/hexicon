import { useEffect, useState } from "react";

import { Dictionary } from "@/shared/game/dictionary";
import {
  getDictionary,
  loadDictionary,
} from "@/client/dictionary/dictionaryLoader";

type DictionaryState =
  | { status: "loading" }
  | { status: "ready"; dictionary: Dictionary }
  | { status: "error" };

/**
 * Loads the word list and provides a word check.
 *
 * @returns `status` of the load, the dictionary data, and `isValidWord()`, which returns `false` until the list is ready.
 */
export const useDictionary = (): {
  status: DictionaryState["status"];
  dictionary: Dictionary | null;
  isValidWord: (word: string) => boolean;
} => {
  const [dictionaryState, setDictionaryState] = useState<DictionaryState>(
    () => {
      const dictionary = getDictionary();
      return dictionary
        ? { status: "ready", dictionary }
        : { status: "loading" };
    },
  );

  useEffect(() => {
    if (getDictionary()) return;

    let cancelled = false;

    const load = async () => {
      try {
        const dictionary = await loadDictionary();
        if (!cancelled) setDictionaryState({ status: "ready", dictionary });
      } catch (error) {
        console.error(error);
        if (!cancelled) setDictionaryState({ status: "error" });
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const dictionary =
    dictionaryState.status === "ready" ? dictionaryState.dictionary : null;

  const isValidWord = (word: string): boolean =>
    dictionaryState.status === "ready" && dictionaryState.dictionary.has(word);

  return { status: dictionaryState.status, dictionary, isValidWord };
};
