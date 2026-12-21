import { useEffect, useRef, type ReactNode } from "react";

import { useReducedMotion } from "@/client/ui/useReducedMotion";

import type { GameEvent } from "@/shared/game/types";

/** How far the word moves when it shakes, in pixels. */
const SHAKE_DISTANCE = 6;

/** How long the word shakes, in milliseconds. */
const SHAKE_MS = 300;

type InvalidWordEvent = Extract<GameEvent, { type: "invalid-word" }>;

type WordDisplayProps = {
  /** The letters of the selected tiles, in the order they were picked. */
  word: string;
  /** If the word is in the dictionary. */
  isValid: boolean;
  invalidWord?: InvalidWordEvent;
  children?: ReactNode;
};

/**
 * Shows the word the player has spelt so far.
 */
export default function WordDisplay({
  word,
  isValid,
  invalidWord,
  children,
}: WordDisplayProps) {
  const wordRef = useRef<HTMLDivElement>(null);
  const shakenFor = useRef(invalidWord);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (shakenFor.current === invalidWord) return;
    shakenFor.current = invalidWord;
    if (invalidWord === undefined || reducedMotion) return;

    wordRef.current?.animate(
      [0, -1, 1, -0.6, 0.6, 0].map((step) => ({
        transform: `translateX(${step * SHAKE_DISTANCE}px)`,
      })),
      { duration: SHAKE_MS, easing: "ease-in-out" },
    );
  }, [invalidWord, reducedMotion]);

  return (
    <div className="flex w-full flex-col gap-1.5 rounded-xl border border-foreground/10 bg-card p-1.5 font-mono sm:min-h-13.5 sm:flex-row sm:items-center sm:gap-3 sm:pl-4">
      <div className="@container min-w-0 sm:flex-1">
        <div
          ref={wordRef}
          className={`flex h-9 items-center justify-center font-semibold tracking-widest whitespace-nowrap transition-colors sm:justify-start ${
            isValid ? "text-foreground" : "text-muted-foreground"
          }`}
          style={{
            fontSize: `min(1.5rem, calc(100cqw / ${0.72 * Math.max(word.length, 1)}))`,
          }}
        >
          {word}
        </div>
      </div>
      {children}
    </div>
  );
}
