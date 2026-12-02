import type { ReactNode } from "react";

type WordDisplayProps = {
  /** The letters of the selected tiles, in the order they were picked. */
  word: string;
  /** If the word is in the dictionary. */
  isValid: boolean;
  children?: ReactNode;
};

/**
 * Shows the word the player has spelt so far.
 */
export default function WordDisplay({
  word,
  isValid,
  children,
}: WordDisplayProps) {
  return (
    <div className="flex w-full flex-col gap-1.5 rounded-xl border border-foreground/10 bg-card p-1.5 font-mono sm:min-h-13.5 sm:flex-row sm:items-center sm:gap-3 sm:pl-4">
      <div className="@container min-w-0 sm:flex-1">
        <div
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
