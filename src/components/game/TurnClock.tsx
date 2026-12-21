import DrainingRing, {
  CLOCK_CENTER,
  CLOCK_SIZE,
  RING_RADIUS,
  RING_STROKE_WIDTH,
} from "@/components/game/DrainingRing";

import { Player } from "@/shared/game/types";

/** The clock is drawn in a more noticeable way when less than this share of the full time is left. */
const LOW_TIME_RATIO = 0.1;

type TurnClockProps = {
  /** The current player. */
  player: Player;
  durationSeconds: number;
  /** Pause before the clock starts. */
  delayMs: number;
  /** Whole seconds left, or `null` when the clock is not running. */
  secondsLeft: number | null;
  /** A value that changes every turn, so the ring knows when to start over. */
  resetKey: number;
};

/** A ring and a number that count down the current turn. */
export default function TurnClock({
  player,
  durationSeconds,
  delayMs,
  secondsLeft,
  resetKey,
}: TurnClockProps) {
  const hasDuration = Number.isFinite(durationSeconds) && durationSeconds > 0;
  const isLow =
    hasDuration &&
    secondsLeft !== null &&
    secondsLeft / durationSeconds < LOW_TIME_RATIO;

  return (
    <div
      className="relative flex size-10 items-center justify-center sm:size-12"
      role="timer"
      aria-label="Time left in turn"
    >
      <svg
        viewBox={`0 0 ${CLOCK_SIZE} ${CLOCK_SIZE}`}
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle
          cx={CLOCK_CENTER}
          cy={CLOCK_CENTER}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={RING_STROKE_WIDTH}
          className="stroke-foreground/10"
        />
        <DrainingRing
          key={resetKey}
          player={player}
          durationSeconds={durationSeconds}
          delayMs={delayMs}
          running={hasDuration && secondsLeft !== null}
          secondsLeft={secondsLeft}
          isLow={isLow}
        />
      </svg>
      <span
        className={`relative font-mono text-sm tabular-nums sm:text-base ${
          isLow ? "font-semibold text-foreground" : "text-muted-foreground"
        }`}
      >
        {secondsLeft ?? ""}
      </span>
    </div>
  );
}
