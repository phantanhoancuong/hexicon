"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import GameDetailsDialog from "@/components/game/GameDetailsDialog";
import WinnerLabel from "@/components/game/WinnerLabel";
import { Button } from "@/components/ui";

import { Perspective } from "@/game/names";

import type { GameState } from "@/types/GameState";
import { Player } from "@/types/HexTile";

const DETAILS_DELAY_MS = 500;

type GameResultProps = {
  winner: Player;
  perspective?: Perspective;
  note?: string;
  state: GameState;
  children: ReactNode;
};

/**
 * Takes the place of the word bar when the game ends.
 *
 * Shows the winner, a button to look at the details of the game, and action buttons to continue.
 */
export default function GameResult({
  winner,
  perspective,
  note,
  state,
  children,
}: GameResultProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsTouched = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!detailsTouched.current) setDetailsOpen(true);
    }, DETAILS_DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex w-full flex-col gap-1.5 rounded-xl border border-foreground/10 bg-card p-1.5 sm:min-h-13.5 sm:flex-row sm:items-center sm:gap-3 sm:pl-4">
      <div className="flex min-h-9 flex-col items-center justify-center sm:flex-1 sm:items-start">
        <p
          role="status"
          className="flex items-center gap-2.5 text-xl font-semibold"
        >
          <WinnerLabel winner={winner} perspective={perspective} />
        </p>
        {note !== undefined && (
          <p role="status" className="min-h-4 text-xs text-muted-foreground">
            {note}
          </p>
        )}
      </div>
      <div className="flex gap-2 max-sm:flex-wrap">
        <Button
          variant="secondary"
          className="max-sm:flex-1"
          onClick={() => {
            detailsTouched.current = true;
            setDetailsOpen(true);
          }}
        >
          DETAILS
        </Button>
        {children}
      </div>
      {detailsOpen && (
        <GameDetailsDialog
          state={state}
          winner={winner}
          perspective={perspective}
          note={note}
          actions={children}
          onClose={() => {
            detailsTouched.current = true;
            setDetailsOpen(false);
          }}
        />
      )}
    </div>
  );
}
