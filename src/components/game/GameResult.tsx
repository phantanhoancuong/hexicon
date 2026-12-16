"use client";

import { type ReactNode, useState } from "react";

import { HEX_CLIP } from "@/components/game/HexTile";
import WordsDialog from "@/components/game/WordsDialog";
import { Button } from "@/components/ui";

import { isYou, Perspective, playerName } from "@/game/names";

import { PLAYER_TAG_CLASS } from "@/lib/tileStyles";

import type { PlayedWord } from "@/types/GameState";
import { Player } from "@/types/HexTile";

type GameResultProps = {
  winner: Player;
  perspective?: Perspective;
  note?: string;
  words?: PlayedWord[];
  children: ReactNode;
};

/**
 * Takes the place of the word bar when the game ends.
 *
 * Shows the winner and buttons to continue.
 */
export default function GameResult({
  winner,
  perspective,
  note,
  words,
  children,
}: GameResultProps) {
  const [wordsOpen, setWordsOpen] = useState(false);

  return (
    <div className="flex w-full flex-col gap-1.5 rounded-xl border border-foreground/10 bg-card p-1.5 sm:min-h-13.5 sm:flex-row sm:items-center sm:gap-3 sm:pl-4">
      <div className="flex min-h-9 flex-col items-center justify-center sm:flex-1 sm:items-start">
        <p
          role="status"
          className="flex items-center gap-2.5 text-xl font-semibold"
        >
          <span
            aria-hidden
            className={`aspect-[2/1.732] h-4 shrink-0 ${PLAYER_TAG_CLASS[winner]}`}
            style={{ clipPath: HEX_CLIP }}
          />
          {playerName(winner, perspective)}{" "}
          {isYou(winner, perspective) ? "win" : "wins"}
        </p>
        {note !== undefined && (
          <p role="status" className="min-h-4 text-xs text-muted-foreground">
            {note}
          </p>
        )}
      </div>
      <div className="flex gap-2 max-sm:flex-wrap">
        {words !== undefined && words.length > 0 && (
          <Button
            variant="secondary"
            className="max-sm:flex-1"
            onClick={() => setWordsOpen(true)}
          >
            WORDS
          </Button>
        )}
        {children}
      </div>
      {wordsOpen && words !== undefined && (
        <WordsDialog
          words={words}
          perspective={perspective}
          onClose={() => setWordsOpen(false)}
        />
      )}
    </div>
  );
}
