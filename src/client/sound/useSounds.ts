import { useCallback } from "react";

import { useVolume } from "@/client/settings/settings";
import type { SoundName } from "@/client/sound/sounds";
import { playSound } from "@/client/sound/sounds";

export const useSounds = () => {
  const [volume] = useVolume();

  return useCallback(
    (name: SoundName, step?: number): void =>
      playSound(name, step, volume / 100),
    [volume],
  );
};
