import type { SoundName } from "@/client/sound/playSound";

type Pattern = number | number[];

const PATTERNS: Record<SoundName, Pattern> = {
  select: 10,
  switchOn: 12,
  switchOff: 12,
  confirm: 18,
  play: [20, 50, 20, 50, 40],
  wildcard: [20, 50, 20, 50, 20, 50, 50],
  penalty: [60, 50, 60],
  turn: [30, 70, 30],
  over: [40, 70, 40, 70, 100],
  bomb: [120, 40, 200],
  bombOver: [120, 40, 200, 150, 40, 70, 100],
};

export const canVibrate = (): boolean =>
  typeof navigator !== "undefined" &&
  "vibrate" in navigator &&
  window.matchMedia("(pointer: coarse)").matches;

export const vibrate = (name: SoundName): void => {
  if (canVibrate()) navigator.vibrate(PATTERNS[name]);
};
