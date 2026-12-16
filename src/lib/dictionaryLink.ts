export const getDefinitionUrl = (word: string): string =>
  `https://en.wiktionary.org/wiki/${encodeURIComponent(word.toLowerCase())}#English`;
