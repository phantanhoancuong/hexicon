/** The bot's difficulty levels. */
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** The game modes to play. */
export const MODES = ["online", "local", "bot"] as const;
export type Mode = (typeof MODES)[number];
