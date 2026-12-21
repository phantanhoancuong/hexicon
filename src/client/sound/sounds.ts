/** The sounds the game can make. */
export type SoundName =
  | "select"
  | "switchOn"
  | "switchOff"
  | "confirm"
  | "play"
  | "wildcard"
  | "penalty"
  | "turn"
  | "over"
  | "bomb"
  | "bombOver";

type Tone = {
  frequency: number;
  endFrequency?: number;
  start: number;
  duration: number;
  type?: OscillatorType;
  noise?: boolean;
  level?: number;
};

const MAX_GAIN = 0.12;

const ATTACK = 0.01;

const SILENCE = 0.0001;

const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];

const RANGE_DB = 24;

const note = (semitonesFromC5: number): number =>
  523.25 * 2 ** (semitonesFromC5 / 12);

const SOUNDS: Record<SoundName, (step: number) => Tone[]> = {
  select: (step) => [
    {
      frequency: note(SCALE[Math.min(step, SCALE.length - 1)]),
      start: 0,
      duration: 0.09,
    },
  ],
  switchOn: () => [
    { frequency: note(7), start: 0, duration: 0.06 },
    { frequency: note(14), start: 0.05, duration: 0.1 },
  ],
  switchOff: () => [
    { frequency: note(14), start: 0, duration: 0.06 },
    { frequency: note(7), start: 0.05, duration: 0.1 },
  ],
  confirm: () => [
    { frequency: note(4), start: 0, duration: 0.09, type: "triangle" },
    { frequency: note(11), start: 0.07, duration: 0.16, type: "triangle" },
  ],
  play: () => [
    { frequency: note(0), start: 0, duration: 0.12, type: "triangle" },
    { frequency: note(4), start: 0.07, duration: 0.12, type: "triangle" },
    { frequency: note(7), start: 0.14, duration: 0.2, type: "triangle" },
  ],
  wildcard: () => [
    { frequency: note(7), start: 0, duration: 0.1, type: "triangle" },
    { frequency: note(12), start: 0.07, duration: 0.1, type: "triangle" },
    { frequency: note(16), start: 0.14, duration: 0.1, type: "triangle" },
    { frequency: note(19), start: 0.21, duration: 0.3, type: "triangle" },
  ],
  penalty: () => [
    {
      frequency: note(-3),
      start: 0,
      duration: 0.12,
      type: "sawtooth",
      level: 0.5,
    },
    {
      frequency: note(-8),
      start: 0.1,
      duration: 0.24,
      type: "sawtooth",
      level: 0.5,
    },
  ],
  turn: () => [
    { frequency: note(4), start: 0, duration: 0.14 },
    { frequency: note(9), start: 0.12, duration: 0.24 },
  ],
  over: () => [
    { frequency: note(0), start: 0, duration: 0.2, type: "triangle" },
    { frequency: note(4), start: 0.16, duration: 0.2, type: "triangle" },
    { frequency: note(7), start: 0.32, duration: 0.2, type: "triangle" },
    { frequency: note(12), start: 0.48, duration: 0.5, type: "triangle" },
  ],
  bomb: () => [
    {
      frequency: 3000,
      endFrequency: 250,
      start: 0,
      duration: 0.3,
      noise: true,
    },
    {
      frequency: 700,
      endFrequency: 70,
      start: 0.04,
      duration: 2,
      noise: true,
      level: 0.8,
    },
    {
      frequency: note(-15),
      endFrequency: note(-39),
      start: 0,
      duration: 1.4,
    },
    {
      frequency: note(-20),
      endFrequency: note(-41),
      start: 0.02,
      duration: 1.1,
      type: "triangle",
      level: 0.8,
    },
    {
      frequency: 1000,
      endFrequency: 100,
      start: 0.3,
      duration: 1,
      noise: true,
      level: 0.45,
    },
  ],
  bombOver: () => [
    ...SOUNDS.bomb(0),
    ...SOUNDS.over(0).map((tone) => ({ ...tone, start: tone.start + 0.8 })),
  ],
};

let context: AudioContext | null = null;

const getContext = (): AudioContext | null => {
  if (typeof AudioContext === "undefined") return null;
  try {
    context ??= new AudioContext();
  } catch {
    return null;
  }
  if (context.state === "suspended") void context.resume();
  return context;
};

const createNoise = (
  audio: AudioContext,
  duration: number,
): AudioBufferSourceNode => {
  const buffer = audio.createBuffer(
    1,
    Math.ceil(audio.sampleRate * duration),
    audio.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const source = audio.createBufferSource();
  source.buffer = buffer;
  return source;
};

const slide = (
  param: AudioParam,
  tone: Tone,
  startAt: number,
  endAt: number,
): void => {
  param.setValueAtTime(tone.frequency, startAt);
  if (tone.endFrequency !== undefined)
    param.exponentialRampToValueAtTime(tone.endFrequency, endAt);
};

const playTone = (audio: AudioContext, tone: Tone, volume: number): void => {
  const peak = Math.max(
    MAX_GAIN * (tone.level ?? 1) * 10 ** ((-(1 - volume) * RANGE_DB) / 20),
    SILENCE * 2,
  );
  const startAt = audio.currentTime + tone.start;
  const endAt = startAt + tone.duration;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(SILENCE, startAt);
  gain.gain.exponentialRampToValueAtTime(peak, startAt + ATTACK);
  gain.gain.exponentialRampToValueAtTime(SILENCE, endAt);
  gain.connect(audio.destination);

  let source: AudioScheduledSourceNode;
  if (tone.noise) {
    source = createNoise(audio, tone.duration + 0.02);
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    slide(filter.frequency, tone, startAt, endAt);
    source.connect(filter);
    filter.connect(gain);
  } else {
    const oscillator = audio.createOscillator();
    oscillator.type = tone.type ?? "sine";
    slide(oscillator.frequency, tone, startAt, endAt);
    oscillator.connect(gain);
    source = oscillator;
  }

  source.start(startAt);
  source.stop(endAt + 0.02);
};

export const playSound = (name: SoundName, step = 0, volume = 1): void => {
  if (volume <= 0) return;
  const audio = getContext();
  if (audio === null) return;
  for (const tone of SOUNDS[name](step)) playTone(audio, tone, volume);
};
