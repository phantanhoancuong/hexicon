import PlayerTag from "@/components/game/PlayerTag";
import TurnClock from "@/components/game/TurnClock";

import { Perspective } from "@/client/game/perspective";
import { TURN_PAUSE_MS } from "@/shared/game/options";
import { Player } from "@/shared/game/types";

type ScoreboardProps = {
  wins: Record<Player, number>;
  currentPlayer: Player;
  turn: number;
  secondsLeft: number | null;
  turnSeconds: number;
  perspective?: Perspective;
};

/** Shows both players, the turn clock, and the turn number. */
export default function Scoreboard({
  wins,
  currentPlayer,
  turn,
  secondsLeft,
  turnSeconds,
  perspective,
}: ScoreboardProps) {
  return (
    <div className="grid w-full shrink-0 grid-cols-[1fr_auto_1fr] overflow-hidden rounded-xl border border-foreground/10 bg-card">
      <PlayerTag
        player={1}
        wins={wins[1]}
        isActive={currentPlayer === 1}
        perspective={perspective}
      />
      <div className="flex flex-col items-center justify-center gap-0.5 px-4 py-2">
        <TurnClock
          player={currentPlayer}
          durationSeconds={turnSeconds}
          delayMs={TURN_PAUSE_MS}
          secondsLeft={secondsLeft}
          resetKey={turn}
        />
        <span className="hidden text-xs text-muted-foreground sm:block">{`Turn ${turn}`}</span>
      </div>
      <PlayerTag
        player={2}
        wins={wins[2]}
        isActive={currentPlayer === 2}
        perspective={perspective}
      />
    </div>
  );
}
