import { useEffect } from "react";

import { createSetting } from "@/lib/createSetting";
import { isBoolean } from "@/lib/guards";

export const useTutorialDone = createSetting<boolean>(
  "tutorialDone",
  false,
  isBoolean,
);

export const useHelpSeen = createSetting<boolean>("helpSeen", false, isBoolean);

/** Marks the help link as seen when the component mounts. */
export const useMarkHelpSeen = (): void => {
  const [, setHelpSeen] = useHelpSeen();

  useEffect(() => {
    setHelpSeen(true);
  }, [setHelpSeen]);
};
