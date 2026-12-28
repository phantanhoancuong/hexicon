import { useCallback } from "react";

import { vibrate } from "@/client/haptics/vibrate";
import { useHaptics, useVolume } from "@/client/settings/preferences";
import type { SoundName } from "@/client/sound/playSound";
import { playSound } from "@/client/sound/playSound";

export const useSounds = () => {
  const [volume] = useVolume();
  const [haptics] = useHaptics();

  return useCallback(
    (name: SoundName, step?: number): void => {
      playSound(name, step, volume / 100);
      if (haptics) vibrate(name);
    },
    [volume, haptics],
  );
};
