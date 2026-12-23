"use client";

import { useState } from "react";

import GameBoard from "@/components/game/GameBoard";
import { Button } from "@/components/ui";

import { chooseMove } from "@/client/game/bot";
import { PROFILES } from "@/client/game/botProfiles";
import { TURN_PAUSE_MS } from "@/shared/game/options";
import {
  GameState,
  HexCoord,
  PassReason,
  Player,
  PLAYERS,
} from "@/shared/game/types";

import { LOCAL, Perspective } from "@/client/game/perspective";
import { hasLetters, toggleKey } from "@/client/game/selection";
import { Dictionary } from "@/shared/game/dictionary";
import { getGameOutcome, isSelectable } from "@/shared/game/grid";
import { coordToKey, getTile } from "@/shared/game/hex";
import {
  applyMove,
  createGameState,
  dealState,
  nextGame,
} from "@/shared/game/state";

import { useDictionary } from "@/client/dictionary/useDictionary";
import { useBotTurn } from "@/client/game/useBotTurn";
import { useCountdown } from "@/client/game/useCountdown";
import { useNoticeEvents } from "@/client/game/useNoticeEvents";
import { useSounds } from "@/client/sound/useSounds";
import { useMarkHelpSeen } from "@/client/tutorial/progress";

import {
  useAlternate,
  useBombs,
  useDifficulty,
  useFlip,
  useTurnSeconds,
  useWildcards,
  useWordHint,
  useWordPenaltySeconds,
} from "@/client/settings/preferences";

type LocalGameProps = {
  botPlayer?: Player;
};

export default function LocalGame({ botPlayer }: LocalGameProps) {
  const [state, setState] = useState<GameState>(() => createGameState());
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const [dealtFor, setDealtFor] = useState<Dictionary | null>(null);
  const [events, setEvents] = useNoticeEvents();
  const { status, dictionary, isValidWord } = useDictionary();
  const [flip] = useFlip();
  const mode = botPlayer === undefined ? "local" : "bot";
  const [alternate] = useAlternate(mode);
  const [bombs] = useBombs(mode);
  const [wildcards] = useWildcards(mode);
  const [wordPenaltySeconds] = useWordPenaltySeconds(mode);
  const [wordHint] = useWordHint(mode);
  const [difficulty] = useDifficulty();
  const [turnSeconds] = useTurnSeconds(mode);
  const [penalty, setPenalty] = useState({ turn: 0, seconds: 0 });
  const play = useSounds();

  const { grid, turn, currentPlayer, wins } = state;
  const penaltySeconds = penalty.turn === turn ? penalty.seconds : 0;
  const result = getGameOutcome(grid);
  const perspective: Perspective =
    botPlayer === undefined ? LOCAL : { kind: "bot", bot: botPlayer };
  const isBotTurn =
    botPlayer === currentPlayer && status === "ready" && !result.over;
  const isFlipped =
    flip && botPlayer === undefined && currentPlayer === PLAYERS[1];

  useMarkHelpSeen();

  // Letters are dealt once the word list is ready.
  if (dictionary && dealtFor !== dictionary) {
    setDealtFor(dictionary);
    setState(
      dealState(
        createGameState(
          PLAYERS[0],
          bombs,
          wildcards,
          wordPenaltySeconds,
          wordHint,
        ),
        dictionary,
      ),
    );
  }

  /**
   * Shows the state after a move and clears the selection.
   *
   * The "played" notice is only shown for the bot's moves, so local play looks the same as before.
   */
  const commit = (next: GameState): void => {
    const bombed = next.events.some((event) => event.type === "bomb");
    if (getGameOutcome(next.grid).over) play(bombed ? "bombOver" : "over");
    else if (bombed) play("bomb");
    else if (next.events.some((event) => event.type === "wildcard")) {
      play("wildcard");
    } else if (next.events.some((event) => event.type === "played")) {
      play("play");
    }

    setState(next);
    setEvents(
      next.events.filter(
        (event) => event.type !== "played" || event.player === botPlayer,
      ),
    );
    setSelectedKeys(new Set());
  };

  const handleSelect = (coord: HexCoord): void => {
    if (result.over || isBotTurn) return;

    const tile = getTile(grid, coord);
    if (!tile || !isSelectable(tile)) return;

    const key = coordToKey(coord);
    if (!selectedKeys.has(key)) play("select", selectedKeys.size);
    setSelectedKeys((prev) => toggleKey(prev, key));
  };

  /**
   * Passes the turn, because time ran out or the bot has no move.
   *
   * @param reason - Why the turn is passed, shown as a notice. Defaults to a timeout.
   */
  const handlePass = (reason: PassReason = "timeout"): void => {
    if (!dictionary) return;

    const outcome = applyMove(state, { type: "pass", reason }, dictionary);
    if (outcome.ok) commit(outcome.state);
  };

  const secondsLeft = useCountdown({
    running: status === "ready" && !result.over,
    durationSeconds: turnSeconds,
    startDelayMs: TURN_PAUSE_MS,
    resetKey: turn,
    penaltySeconds,
    onExpire: () => handlePass(),
  });

  /**
   * Takes the game's `wordPenaltySeconds` off the turn for an invalid word.
   *
   * If that is all the time left, the turn is passed as if the clock ran out.
   */
  const penalize = (): void => {
    if (secondsLeft === null || secondsLeft <= state.wordPenaltySeconds) {
      handlePass();
      return;
    }

    play("penalty");
    setPenalty({ turn, seconds: penaltySeconds + state.wordPenaltySeconds });
    setEvents([{ type: "invalid-word", player: currentPlayer }]);
  };

  const handleSubmit = (): void => {
    if (result.over || !dictionary) return;

    const outcome = applyMove(
      state,
      { type: "submit", keys: [...selectedKeys] },
      dictionary,
    );
    if (outcome.ok) commit(outcome.state);
    else if (outcome.reason === "invalid-word") {
      if (state.wordPenaltySeconds > 0) penalize();
      else setEvents([{ type: "invalid-word", player: currentPlayer }]);
    }
  };

  const selectKey = (key: string): void =>
    setSelectedKeys((prev) => new Set(prev).add(key));

  useBotTurn({
    enabled: isBotTurn,
    resetKey: turn,
    chooseMove: () =>
      dictionary
        ? chooseMove(grid, currentPlayer, dictionary, PROFILES[difficulty])
        : null,
    onSelect: selectKey,
    onSubmit: handleSubmit,
    onPass: () => handlePass("pass"),
  });

  /**
   * Starts the next game on a fresh board, updating and keeping the win counts.
   *
   * With ALTERNATE FIRST TURN on, the next player after the last game's starter goes first. Otherwise the same player starts again.
   */
  const resetGame = (): void => {
    if (!dictionary) return;

    setState(nextGame(state, dictionary, alternate));
    setEvents([]);
    setSelectedKeys(new Set());
  };

  return (
    <GameBoard
      grid={grid}
      selectedKeys={selectedKeys}
      currentPlayer={result.over ? result.winner : currentPlayer}
      wins={wins}
      turn={turn}
      secondsLeft={secondsLeft}
      turnSeconds={turnSeconds}
      status={status}
      events={events}
      perspective={perspective}
      isValidWord={
        state.wordHint && state.wordPenaltySeconds === 0
          ? isValidWord
          : hasLetters
      }
      submitAnyWord={state.wordPenaltySeconds > 0 || !state.wordHint}
      canPlay={!result.over && !isBotTurn}
      flipped={isFlipped}
      gameOver={
        result.over
          ? {
              winner: result.winner,
              state,
              actions: (
                <Button
                  autoFocus
                  className="flex-1 sm:min-w-28 sm:flex-none"
                  onClick={resetGame}
                >
                  PLAY AGAIN
                </Button>
              ),
            }
          : undefined
      }
      onSelect={handleSelect}
      onSubmit={handleSubmit}
    />
  );
}
