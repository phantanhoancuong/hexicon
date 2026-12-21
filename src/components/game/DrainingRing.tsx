import { useEffect, useRef } from "react";

import { Player } from "@/shared/game/types";

/** The size of the clock's drawing area, in `viewBox` units. Used by `TurnClock`. */
export const CLOCK_SIZE = 48;
export const CLOCK_CENTER = CLOCK_SIZE / 2;

/** The radius and thickness of the ring, in `viewBox` units. */
export const RING_RADIUS = 20;
export const RING_STROKE_WIDTH = 2;

const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const RESYNC_SECONDS = 2;

const STROKE_CLASS: Record<Player, string> = {
  1: "stroke-player-1",
  2: "stroke-player-2",
};

type DrainingRingProps = {
  /** The current player. */
  player: Player;
  durationSeconds: number;
  /** How long the ring stays full before it starts to drain. */
  delayMs: number;
  /** If the ring should be draining. */
  running: boolean;
  secondsLeft: number | null;
  /** If little time is left, the ring is drawn more stronger. */
  isLow: boolean;
};

/** The ring of the turn clock draining over the turn. */
export default function DrainingRing({
  player,
  durationSeconds,
  delayMs,
  running,
  secondsLeft,
  isLow,
}: DrainingRingProps) {
  const ringRef = useRef<SVGCircleElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const secondsLeftRef = useRef(secondsLeft);

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  });

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || !running) return;

    const secondsUsed =
      durationSeconds - (secondsLeftRef.current ?? durationSeconds);
    const delay = secondsUsed > 0 ? -secondsUsed * 1000 : delayMs;

    const animation = ring.animate(
      [{ strokeDashoffset: 0 }, { strokeDashoffset: CIRCUMFERENCE }],
      {
        duration: durationSeconds * 1000,
        delay,
        easing: "linear",
        fill: "both",
      },
    );

    animationRef.current = animation;

    return () => {
      animation.cancel();
      animationRef.current = null;
    };
  }, [running, durationSeconds, delayMs]);

  useEffect(() => {
    const animation = animationRef.current;
    if (!animation || secondsLeft === null) return;

    const delay = Number(animation.effect?.getTiming().delay ?? 0);
    const secondsUsed = Math.max(
      0,
      (Number(animation.currentTime) - delay) / 1000,
    );
    if (
      Math.abs(Math.ceil(durationSeconds - secondsUsed) - secondsLeft) <=
      RESYNC_SECONDS
    )
      return;

    const secondsGone = durationSeconds - secondsLeft;
    animation.effect?.updateTiming({
      delay: secondsGone > 0 ? -secondsGone * 1000 : delayMs,
    });
    animation.currentTime = 0;
  }, [secondsLeft, durationSeconds, delayMs]);

  return (
    <circle
      ref={ringRef}
      cx={CLOCK_CENTER}
      cy={CLOCK_CENTER}
      r={RING_RADIUS}
      fill="none"
      strokeWidth={RING_STROKE_WIDTH}
      strokeDasharray={CIRCUMFERENCE}
      className={isLow ? "stroke-foreground" : STROKE_CLASS[player]}
    />
  );
}
