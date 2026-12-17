import { type ReactNode } from "react";

import SplitBar from "@/components/game/SplitBar";
import WinPips from "@/components/game/WinPips";
import WordPips from "@/components/game/WordPips";

import { PLAYERS } from "@/game/constants";
import { Perspective, playerName } from "@/game/names";
import { getWordStats } from "@/game/stats";

import type { GameState } from "@/types/GameState";

type GameSummaryProps = {
  state: GameState;
  perspective?: Perspective;
  titled?: boolean;
};

const formatAverage = (average: number | null): string =>
  average === null ? "-" : average.toFixed(1);

function StatRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 py-2.5">
      <span className="text-center text-[10px] font-semibold tracking-widest text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

export default function GameSummary({
  state,
  perspective,
  titled = true,
}: GameSummaryProps) {
  const [first, second] = PLAYERS;
  const firstStats = getWordStats(state.words, first);
  const secondStats = getWordStats(state.words, second);
  const { averageLength: firstAverage } = firstStats;
  const { averageLength: secondAverage } = secondStats;
  const turns = state.turn - 1;

  return (
    <section aria-label="Summary" className="flex flex-col">
      <div className="flex items-baseline justify-between pt-3.5 pb-2.5">
        <h2
          className={
            titled
              ? "text-xs font-semibold tracking-widest text-muted-foreground"
              : "sr-only"
          }
        >
          SUMMARY
        </h2>
        <span
          className={`text-xs text-muted-foreground ${titled ? "" : "mx-auto"}`}
        >
          {turns} {turns === 1 ? "turn" : "turns"}
        </span>
      </div>
      <div className="grid divide-y divide-foreground/10 border-t border-foreground/10">
        <StatRow label="WINS">
          <div className="grid grid-cols-2 text-xs font-semibold tracking-widest text-muted-foreground">
            <span>{playerName(first, perspective).toUpperCase()}</span>
            <span className="text-end">
              {playerName(second, perspective).toUpperCase()}
            </span>
          </div>
          <div className="grid min-h-[1.875rem] grid-cols-2">
            <WinPips player={first} wins={state.wins[first]} />
            <div className="flex justify-end">
              <WinPips player={second} wins={state.wins[second]} />
            </div>
          </div>
        </StatRow>
        <StatRow label="CAPTURED">
          <SplitBar values={[state.captured[first], state.captured[second]]} />
        </StatRow>
        <StatRow label="LOST">
          <SplitBar values={[state.lost[first], state.lost[second]]} />
        </StatRow>
        <StatRow label="AVERAGE LENGTH">
          <SplitBar
            values={
              firstAverage !== null && secondAverage !== null
                ? [firstAverage, secondAverage]
                : [0, 0]
            }
            texts={[formatAverage(firstAverage), formatAverage(secondAverage)]}
          />
        </StatRow>
        <StatRow label="LONGEST WORD">
          <WordPips
            words={{
              [first]: firstStats.longest,
              [second]: secondStats.longest,
            }}
          />
        </StatRow>
      </div>
    </section>
  );
}
