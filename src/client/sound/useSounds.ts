import { useCallback } from "react";

import { useVolume } from "@/client/settings/preferences";
import type { SoundName } from "@/client/sound/playSound";
import { playSound } from "@/client/sound/playSound";

export const useSounds = () => {
  const [volume] = useVolume();

  return useCallback(
    (name: SoundName, step?: number): void =>
      playSound(name, step, volume / 100),
    [volume],
  );
};
