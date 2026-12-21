import { useEffect, useRef, useState } from "react";

const DISPLAY_INTERVAL_MS = 250;

type UseCountdownOptions = {
  /** If the countdown is active */
  running: boolean;
  durationSeconds: number;
  /** Pause before the clock starts. */
  startDelayMs: number;
  /** A value that changes every turn, so the ring knows when to start over. */
  resetKey: number;
  /** Seconds taken off the turn so far. Defaults to none. */
  penaltySeconds?: number;
  /** Called once when the time runs out. */
  onExpire: () => void;
};

/** The last time shown. */
type Tick = {
  key: number;
  secondsLeft: number;
};

const secondsLeftUntil = (deadline: number, durationSeconds: number): number =>
  Math.min(
    durationSeconds,
    Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
  );

const nextTick = (prev: Tick | null, key: number, secondsLeft: number): Tick =>
  prev?.key === key && prev.secondsLeft === secondsLeft
    ? prev
    : { key, secondsLeft };

/**
 * Counts down from a duration and calls `onExpire` at zero.
 *
 * The full duration is shown for `startDelayMs` before the countdown begins.
 *
 * `penaltySeconds` moves the end of the turn earlier without restarting the countdown.
 *
 * @param  options - The countdown settings.
 * @returns Whole seconds left, or `null` when the countdown is not active.
 */
export const useCountdown = ({
  running,
  durationSeconds,
  startDelayMs,
  resetKey,
  penaltySeconds = 0,
  onExpire,
}: UseCountdownOptions): number | null => {
  const [tick, setTick] = useState<Tick | null>(null);
  const onExpireRef = useRef(onExpire);
  const turnEndRef = useRef(0);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    turnEndRef.current = Date.now() + startDelayMs + durationSeconds * 1000;
  }, [resetKey, running, durationSeconds, startDelayMs]);

  useEffect(() => {
    if (!running) return;

    const deadline = turnEndRef.current - penaltySeconds * 1000;

    const update = () =>
      setTick((prev) =>
        nextTick(prev, resetKey, secondsLeftUntil(deadline, durationSeconds)),
      );

    const first = setTimeout(update, 0);
    const display = setInterval(update, DISPLAY_INTERVAL_MS);
    const expiry = setTimeout(
      () => onExpireRef.current(),
      Math.max(0, deadline - Date.now()),
    );

    return () => {
      clearTimeout(first);
      clearInterval(display);
      clearTimeout(expiry);
    };
  }, [resetKey, running, durationSeconds, startDelayMs, penaltySeconds]);

  if (!running || tick === null || tick.key !== resetKey) return null;
  return tick.secondsLeft;
};

export const useDeadlineCountdown = (
  deadline: number | null,
  durationSeconds: number,
): number | null => {
  const [tick, setTick] = useState<Tick | null>(null);

  useEffect(() => {
    if (deadline === null) return;

    const update = () => {
      const secondsLeft = secondsLeftUntil(deadline, durationSeconds);

      setTick((prev) => nextTick(prev, deadline, secondsLeft));
      if (secondsLeft === 0) clearInterval(display);
    };

    const first = setTimeout(update, 0);
    const display = setInterval(update, DISPLAY_INTERVAL_MS);

    return () => {
      clearTimeout(first);
      clearInterval(display);
    };
  }, [deadline, durationSeconds]);

  if (deadline === null || tick === null || tick.key !== deadline) return null;
  return tick.secondsLeft;
};
