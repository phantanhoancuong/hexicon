"use client";

import { useEffect } from "react";

import { useMusic, useVolume } from "@/client/settings/preferences";
import { getContext } from "@/client/sound/audioContext";
import { startMusic, stopMusic } from "@/client/sound/music";

export default function BackgroundMusic() {
  const [music] = useMusic();
  const [volume] = useVolume();
  const playing = music && volume > 0;

  useEffect(() => {
    if (!playing) return;
    return stopMusic;
  }, [playing]);

  useEffect(() => {
    if (!playing) return;

    const sync = (): void => {
      if (document.hidden) stopMusic();
      else startMusic(volume / 100);
    };
    const unlock = (): void => void getContext();

    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [playing, volume]);

  return null;
}
