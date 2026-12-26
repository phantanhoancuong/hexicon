import { getContext, note, volumeGain } from "@/client/sound/audioContext";
import { getHarmonyNotes, snapToHarmony } from "@/client/sound/music";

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

const MAX_GAIN = 0.08;

const ATTACK = 0.02;

const PLUCK_PARTIALS = [
  { ratio: 1, level: 0.75, decay: 1 },
  { ratio: 2, level: 0.25, decay: 0.5 },
];

const PLUCK_ATTACK = 0.012;

const PLUCK_RING = 2.5;

const TAP_OFFSET = -12;

const EFFECTS_FILTER_FREQUENCY = 2000;

const EFFECTS_FILTER_Q = 0.5;

const SILENCE = 0.0001;

const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];

const harmonized = (semitonesFromC5: number): number =>
  note(snapToHarmony(semitonesFromC5));

const SOUNDS: Record<SoundName, (step: number) => Tone[]> = {
  select: (step) => {
    const notes = getHarmonyNotes() ?? SCALE;
    return [
      {
        frequency: note(notes[Math.min(step, notes.length - 1)] + TAP_OFFSET),
        start: 0,
        duration: 0.09,
      },
    ];
  },
  switchOn: () => [
    { frequency: harmonized(-5), start: 0, duration: 0.06 },
    { frequency: harmonized(2), start: 0.05, duration: 0.1 },
  ],
  switchOff: () => [
    { frequency: harmonized(2), start: 0, duration: 0.06 },
    { frequency: harmonized(-5), start: 0.05, duration: 0.1 },
  ],
  confirm: () => [
    { frequency: harmonized(-8), start: 0, duration: 0.09 },
    {
      frequency: harmonized(-1),
      start: 0.07,
      duration: 0.16,
    },
  ],
  play: () => [
    { frequency: harmonized(0), start: 0, duration: 0.12 },
    { frequency: harmonized(4), start: 0.07, duration: 0.12 },
    { frequency: harmonized(7), start: 0.14, duration: 0.2 },
  ],
  wildcard: () => [
    { frequency: harmonized(-5), start: 0, duration: 0.1 },
    { frequency: harmonized(0), start: 0.07, duration: 0.1 },
    { frequency: harmonized(4), start: 0.14, duration: 0.1 },
    { frequency: harmonized(7), start: 0.21, duration: 0.3 },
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
    { frequency: harmonized(4), start: 0, duration: 0.14 },
    { frequency: harmonized(9), start: 0.12, duration: 0.24 },
  ],
  over: () => [
    { frequency: harmonized(-12), start: 0, duration: 0.2 },
    { frequency: harmonized(-8), start: 0.16, duration: 0.2 },
    { frequency: harmonized(-5), start: 0.32, duration: 0.2 },
    { frequency: harmonized(0), start: 0.48, duration: 0.5 },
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

let effectsBus: BiquadFilterNode | null = null;

const getEffectsBus = (audio: AudioContext): BiquadFilterNode => {
  if (effectsBus === null) {
    effectsBus = audio.createBiquadFilter();
    effectsBus.type = "lowpass";
    effectsBus.frequency.value = EFFECTS_FILTER_FREQUENCY;
    effectsBus.Q.value = EFFECTS_FILTER_Q;
    effectsBus.connect(audio.destination);
  }
  return effectsBus;
};

const isPluck = (tone: Tone): boolean =>
  !tone.noise && tone.endFrequency === undefined && tone.type !== "sawtooth";

const playPluck = (
  audio: AudioContext,
  tone: Tone,
  peak: number,
  startAt: number,
): void => {
  const ring = tone.duration * PLUCK_RING;
  for (const { ratio, level, decay } of PLUCK_PARTIALS) {
    const endAt = startAt + ring * decay;

    const gain = audio.createGain();
    gain.gain.setValueAtTime(SILENCE, startAt);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(peak * level, SILENCE * 2),
      startAt + PLUCK_ATTACK,
    );
    gain.gain.exponentialRampToValueAtTime(SILENCE, endAt);
    gain.connect(getEffectsBus(audio));

    const oscillator = audio.createOscillator();
    oscillator.frequency.setValueAtTime(tone.frequency * ratio, startAt);
    oscillator.connect(gain);
    oscillator.start(startAt);
    oscillator.stop(endAt + 0.02);
  }
};

const playTone = (audio: AudioContext, tone: Tone, volume: number): void => {
  const peak = Math.max(
    MAX_GAIN * (tone.level ?? 1) * volumeGain(volume),
    SILENCE * 2,
  );
  const startAt = audio.currentTime + tone.start;
  if (isPluck(tone)) {
    playPluck(audio, tone, peak, startAt);
    return;
  }
  const endAt = startAt + tone.duration;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(SILENCE, startAt);
  gain.gain.exponentialRampToValueAtTime(peak, startAt + ATTACK);
  gain.gain.exponentialRampToValueAtTime(SILENCE, endAt);
  gain.connect(getEffectsBus(audio));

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
