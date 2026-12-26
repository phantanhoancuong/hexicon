import { getContext, note, volumeGain } from "@/client/sound/audioContext";

const CHORDS = [
  [-12, -5, 4],
  [-15, -8, 0],
  [-19, -12, -3],
  [-17, -10, -1],
];

const MELODY = [0, 2, 4, 7, 9, 12];

const PITCH_CLASSES = [
  [0, 2, 4, 7, 9],
  [0, 2, 4, 7, 9],
  [0, 2, 5, 7, 9],
  [2, 4, 7, 9, 11],
];

const MUSIC_GAIN = 0.08;

const PAD_LEVEL = 0.14;

const PAD_VOICES = 2;

const MELODY_LEVEL = 0.12;

const SILENCE = 0.0001;

const STEP_SECONDS = 1;

const STEPS_PER_CHORD = 8;

const CHORD_SECONDS = STEP_SECONDS * STEPS_PER_CHORD;

const CROSSOVER_SECONDS = 1.4;

const NOTES_RANGE = 28;

const PAD_ATTACK = 2.5;

const PAD_RELEASE = 3;

const MELODY_ATTACK = 0.03;

const MELODY_DECAY = 1.2;

const MELODY_CHANCE = 0.4;

const OFF_BEAT_CHANCE = 0.3;

const FILTER_FREQUENCY = 2200;

const DUCK_LEVEL = 0.25;

const DUCK_HOLD_SECONDS = 4;

const DUCK_ATTACK = 0.08;

const DUCK_RELEASE = 1.2;

const FADE_IN_SECONDS = 2;

const FADE_OUT_SECONDS = 0.5;

const SCHEDULE_AHEAD_SECONDS = 6;

const TICK_MS = 1000;

type Music = {
  audio: AudioContext;
  master: GainNode;
  filter: BiquadFilterNode;
  duck: GainNode;
  activeUntil: number;
  ducked: boolean;
  timer: ReturnType<typeof setInterval>;
  startTime: number;
  nextTime: number;
  step: number;
  melodyIndex: number;
};

let music: Music | null = null;

const playPad = (
  { audio, filter }: Music,
  semitones: number,
  startAt: number,
): void => {
  const endAt = startAt + CHORD_SECONDS + PAD_RELEASE;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(PAD_LEVEL, startAt + PAD_ATTACK);
  gain.gain.setValueAtTime(PAD_LEVEL, startAt + CHORD_SECONDS);
  gain.gain.linearRampToValueAtTime(0, endAt);
  gain.connect(filter);

  const oscillator = audio.createOscillator();
  oscillator.frequency.value = note(semitones);
  oscillator.connect(gain);
  oscillator.start(startAt);
  oscillator.stop(endAt + 0.05);
};

const playMelodyNote = (
  { audio, filter }: Music,
  semitones: number,
  startAt: number,
): void => {
  const endAt = startAt + MELODY_DECAY;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(SILENCE, startAt);
  gain.gain.exponentialRampToValueAtTime(MELODY_LEVEL, startAt + MELODY_ATTACK);
  gain.gain.exponentialRampToValueAtTime(SILENCE, endAt);
  gain.connect(filter);

  const oscillator = audio.createOscillator();
  oscillator.frequency.value = note(semitones);
  oscillator.connect(gain);
  oscillator.start(startAt);
  oscillator.stop(endAt + 0.05);
};

const scheduleStep = (current: Music): void => {
  const { step, nextTime } = current;

  if (step % STEPS_PER_CHORD === 0) {
    const chord = CHORDS[(step / STEPS_PER_CHORD) % CHORDS.length];
    for (const semitones of chord.slice(0, PAD_VOICES))
      playPad(current, semitones, nextTime);
  }

  if (Math.random() < MELODY_CHANCE) {
    const move = Math.floor(Math.random() * 5) - 2;
    current.melodyIndex = Math.min(
      Math.max(current.melodyIndex + move, 0),
      MELODY.length - 1,
    );
    const offset = Math.random() < OFF_BEAT_CHANCE ? STEP_SECONDS / 2 : 0;
    playMelodyNote(current, MELODY[current.melodyIndex], nextTime + offset);
  }

  current.step += 1;
  current.nextTime += STEP_SECONDS;
};

const getPitchClasses = (): number[] | null => {
  if (music === null) return null;
  const elapsed = music.audio.currentTime - music.startTime - CROSSOVER_SECONDS;
  const chord = Math.floor(Math.max(elapsed, 0) / CHORD_SECONDS);
  return PITCH_CLASSES[chord % PITCH_CLASSES.length];
};

export const getHarmonyNotes = (): number[] | null => {
  const pitchClasses = getPitchClasses();
  if (pitchClasses === null) return null;
  const notes: number[] = [];
  for (let semitones = 0; semitones <= NOTES_RANGE; semitones++)
    if (pitchClasses.includes(semitones % 12)) notes.push(semitones);
  return notes;
};

export const snapToHarmony = (semitones: number): number => {
  const pitchClasses = getPitchClasses();
  if (pitchClasses === null) return semitones;
  let nearest = semitones;
  let distance = Infinity;
  for (let candidate = semitones - 6; candidate <= semitones + 6; candidate++) {
    if (!pitchClasses.includes(((candidate % 12) + 12) % 12)) continue;
    if (Math.abs(candidate - semitones) < distance) {
      nearest = candidate;
      distance = Math.abs(candidate - semitones);
    }
  }
  return nearest;
};

const releaseDuck = (current: Music): void => {
  if (!current.ducked || current.audio.currentTime < current.activeUntil)
    return;
  current.ducked = false;
  current.duck.gain.setTargetAtTime(1, current.audio.currentTime, DUCK_RELEASE);
};

export const markActivity = (): void => {
  if (music === null) return;
  music.activeUntil = music.audio.currentTime + DUCK_HOLD_SECONDS;
  if (music.ducked) return;
  music.ducked = true;
  music.duck.gain.setTargetAtTime(
    DUCK_LEVEL,
    music.audio.currentTime,
    DUCK_ATTACK,
  );
};

export const startMusic = (volume: number): void => {
  if (music !== null) {
    setMusicVolume(volume);
    return;
  }
  const audio = getContext();
  if (audio === null) return;

  const master = audio.createGain();
  master.gain.setValueAtTime(SILENCE, audio.currentTime);
  master.gain.exponentialRampToValueAtTime(
    Math.max(MUSIC_GAIN * volumeGain(volume), SILENCE * 2),
    audio.currentTime + FADE_IN_SECONDS,
  );
  master.connect(audio.destination);

  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = FILTER_FREQUENCY;

  const duck = audio.createGain();
  duck.connect(master);
  filter.connect(duck);

  const current: Music = {
    audio,
    master,
    filter,
    duck,
    activeUntil: 0,
    ducked: false,
    timer: setInterval(() => {
      while (current.nextTime < audio.currentTime + SCHEDULE_AHEAD_SECONDS)
        scheduleStep(current);
      releaseDuck(current);
    }, TICK_MS),
    startTime: audio.currentTime + 0.1,
    nextTime: audio.currentTime + 0.1,
    step: 0,
    melodyIndex: 2,
  };
  music = current;

  while (current.nextTime < audio.currentTime + SCHEDULE_AHEAD_SECONDS)
    scheduleStep(current);
};

export const setMusicVolume = (volume: number): void => {
  if (music === null) return;
  music.master.gain.setTargetAtTime(
    MUSIC_GAIN * volumeGain(volume),
    music.audio.currentTime,
    0.05,
  );
};

export const stopMusic = (): void => {
  if (music === null) return;
  const { audio, master, filter, duck, timer } = music;
  music = null;

  clearInterval(timer);
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(0, audio.currentTime, FADE_OUT_SECONDS / 4);
  setTimeout(() => {
    duck.disconnect();
    filter.disconnect();
    master.disconnect();
  }, FADE_OUT_SECONDS * 1000);
};
