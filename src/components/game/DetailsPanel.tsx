"use client";

import { useState } from "react";

import GameSummary from "@/components/game/GameSummary";
import GameWords from "@/components/game/GameWords";
import PagerTabs from "@/components/game/PagerTabs";

import { Perspective } from "@/client/game/perspective";

import type { GameState } from "@/shared/game/types";

const TABS = ["Summary", "Words"] as const;

type DetailsPanelProps = {
  state: GameState;
  perspective?: Perspective;
};

/**
 * Shows the summary and the words of a finished game as tabs in one card.
 *
 * Both tabs share one grid cell, so the card keeps its height when the tab changes, and each tab scrolls by itself.
 */
export default function DetailsPanel({
  state,
  perspective,
}: DetailsPanelProps) {
  const [tab, setTab] = useState(0);

  const tabClass = (index: number): string =>
    `relative col-start-1 row-start-1 min-h-0 overflow-y-auto scrollbar-soft px-2 transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
      index === tab ? "opacity-100" : "invisible opacity-0"
    }`;

  return (
    <aside
      aria-label="Game details"
      className="flex min-h-0 w-(--details-width) shrink-0 flex-col rounded-xl border border-foreground/10 bg-card"
    >
      <div className="shrink-0 pt-1.5">
        <PagerTabs labels={TABS} page={tab} onSelect={setTab} />
      </div>
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] pb-1.5">
        <div inert={tab !== 0} className={tabClass(0)}>
          <GameSummary state={state} perspective={perspective} titled={false} />
        </div>
        <div inert={tab !== 1} className={tabClass(1)}>
          <GameWords state={state} perspective={perspective} titled={false} />
        </div>
      </div>
    </aside>
  );
}
