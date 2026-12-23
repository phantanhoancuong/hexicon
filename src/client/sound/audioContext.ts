const RANGE_DB = 24;

let context: AudioContext | null = null;

export const getContext = (): AudioContext | null => {
  if (typeof AudioContext === "undefined") return null;
  try {
    context ??= new AudioContext();
  } catch {
    return null;
  }
  if (context.state === "suspended") void context.resume();
  return context;
};

export const note = (semitonesFromC5: number): number =>
  523.25 * 2 ** (semitonesFromC5 / 12);

export const volumeGain = (volume: number): number =>
  10 ** ((-(1 - volume) * RANGE_DB) / 20);
