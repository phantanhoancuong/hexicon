"use client";

import { type ReactNode, useState } from "react";

import SplitBar from "@/components/game/SplitBar";
import WinnerLabel from "@/components/game/WinnerLabel";
import WinPips from "@/components/game/WinPips";
import WordPips from "@/components/game/WordPips";
import { Dialog, Icon, SettingsTabs } from "@/components/ui";

import { PLAYERS } from "@/game/constants";
import { Perspective, playerName } from "@/game/names";
import { getWordStats } from "@/game/stats";

import { close } from "@/icons";
import { getDefinitionUrl } from "@/lib/dictionaryLink";

import type { GameState } from "@/types/GameState";
import type { Player } from "@/types/HexTile";

type GameDetailsDialogProps = {
  state: GameState;
  winner: Player;
  perspective?: Perspective;
  note?: string;
  actions: ReactNode;
  onClose: () => void;
};

const WORD_LINK_CLASS =
  "hit-area text-sm font-semibold tracking-wide underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground";

const LABEL_CLASS =
  "text-[10px] font-semibold tracking-widest text-muted-foreground";

const formatAverage = (average: number | null): string =>
  average === null ? "-" : average.toFixed(1);

function StatRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 py-2.5">
      <span className={`${LABEL_CLASS} text-center`}>{label}</span>
      {children}
    </div>
  );
}

function Summary({
  state,
  perspective,
}: {
  state: GameState;
  perspective?: Perspective;
}) {
  const [first, second] = PLAYERS;
  const firstStats = getWordStats(state.words, first);
  const secondStats = getWordStats(state.words, second);
  const { averageLength: firstAverage } = firstStats;
  const { averageLength: secondAverage } = secondStats;

  return (
    <>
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
          words={{ [first]: firstStats.longest, [second]: secondStats.longest }}
        />
      </StatRow>
    </>
  );
}

function WordList({
  state,
  perspective,
}: {
  state: GameState;
  perspective?: Perspective;
}) {
  return (
    <>
      {PLAYERS.map((player) => {
        const words = [
          ...new Set(
            state.words
              .filter((entry) => entry.player === player)
              .map((entry) => entry.word),
          ),
        ];

        return (
          <section key={player} className="flex flex-col gap-2 py-3.5">
            <h3 className="text-xs font-semibold tracking-widest text-muted-foreground">
              {playerName(player, perspective).toUpperCase()}
            </h3>
            {words.length === 0 ? (
              <p className="text-sm text-muted-foreground">No words</p>
            ) : (
              <ul className="flex flex-wrap gap-x-5 gap-y-0.5">
                {words.map((word) => (
                  <li key={word} className="flex h-8 items-center">
                    <a
                      href={getDefinitionUrl(word)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={WORD_LINK_CLASS}
                    >
                      {word}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}

export default function GameDetailsDialog({
  state,
  winner,
  perspective,
  note,
  actions,
  onClose,
}: GameDetailsDialogProps) {
  const [tab, setTab] = useState("summary");
  const turns = state.turn - 1;

  return (
    <Dialog
      labelledBy="details-title"
      onClose={onClose}
      twoColumns
      className="gap-4"
    >
      {(closeDialog) => (
        <>
          <div className="flex items-center gap-3">
            <h2
              id="details-title"
              className="flex items-center gap-2.5 text-lg font-semibold"
            >
              <span className="sr-only">Game details: </span>
              <WinnerLabel winner={winner} perspective={perspective} />
            </h2>
            <span className="ml-auto text-xs text-muted-foreground">
              {turns} {turns === 1 ? "turn" : "turns"}
            </span>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close game details"
              className="-mr-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <Icon src={close} className="size-6" />
            </button>
          </div>
          <SettingsTabs
            active={tab}
            onChange={setTab}
            tabs={[
              {
                id: "summary",
                label: "SUMMARY",
                heading: "SUMMARY",
                children: <Summary state={state} perspective={perspective} />,
              },
              {
                id: "words",
                label: "WORDS",
                heading: "WORDS",
                children: <WordList state={state} perspective={perspective} />,
              },
            ]}
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {note !== undefined && (
              <p
                role="status"
                className="min-h-4 text-xs text-muted-foreground"
              >
                {note}
              </p>
            )}
            <div className="flex gap-2 max-sm:flex-wrap sm:ml-auto">
              {actions}
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}
