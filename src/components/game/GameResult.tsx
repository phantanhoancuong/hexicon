import { type ReactNode } from "react";

import WinnerLabel from "@/components/game/WinnerLabel";
import { Perspective } from "@/client/game/perspective";

import { Player } from "@/shared/game/types";

type GameResultProps = {
  winner: Player;
  perspective?: Perspective;
  note?: string;
  children: ReactNode;
};

export default function GameResult({
  winner,
  perspective,
  note,
  children,
}: GameResultProps) {
  return (
    <div className="flex w-full flex-col items-center gap-1.5 rounded-xl border border-foreground/10 bg-card p-1.5">
      <div className="flex min-h-9 flex-col items-center justify-center">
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
      <div className="flex gap-2 max-sm:w-full max-sm:flex-wrap">
        {children}
      </div>
    </div>
  );
}
