import { type ReactNode } from "react";

import WinnerLabel from "@/components/game/WinnerLabel";
import { Perspective } from "@/game/names";

import { Player } from "@/types/HexTile";

type GameResultProps = {
  winner: Player;
  perspective?: Perspective;
  note?: string;
  children: ReactNode;
};

/**
 * Takes the place of the word bar when the game ends.
 *
 * Shows the winner and the buttons to continue.
 */
export default function GameResult({
  winner,
  perspective,
  note,
  children,
}: GameResultProps) {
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
      <div className="flex gap-2 max-sm:flex-wrap">{children}</div>
    </div>
  );
}
