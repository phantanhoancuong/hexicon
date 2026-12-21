import { useEffect, useState } from "react";

import { GameEvent } from "@/shared/game/types";
import { NOTICE_MS } from "@/client/game/timing";

/**
 * Holds the notices to show to players.
 *
 * The notices are cleared after `NOTICE_MS`.
 *
 * @returns The notices and a function to set notices.
 */
export function useNoticeEvents() {
  const [events, setEvents] = useState<GameEvent[]>([]);

  useEffect(() => {
    if (events.length === 0) return;

    const timeout = setTimeout(() => setEvents([]), NOTICE_MS);
    return () => clearTimeout(timeout);
  }, [events]);

  return [events, setEvents] as const;
}
