"use client";

import { useState } from "react";

import GameBoard from "@/components/game/GameBoard";
import GameResult from "@/components/game/GameResult";
import { Button } from "@/components/ui";

import { chooseMove } from "@/game/bot";
import { PROFILES } from "@/game/botProfiles";
import { PLAYERS, TURN_PAUSE_MS, WORD_PENALTY_SECONDS } from "@/game/constants";

import { Dictionary } from "@/game/dictionary";
import { applyMove, createGameState, dealState, nextGame } from "@/game/game";
import { getGameResult, isSelectable } from "@/game/grid";
import { coordToKey, getTile } from "@/game/hex";
import { LOCAL, Perspective } from "@/game/names";
import { toggleKey } from "@/game/selection";

import { useBotTurn } from "@/hooks/useBotTurn";
import { useCountdown } from "@/hooks/useCountdown";
import { useDictionary } from "@/hooks/useDictionary";
import { useMarkHelpSeen } from "@/hooks/useMarkHelpSeen";
import { useNoticeEvents } from "@/hooks/useNoticeEvents";
import { useSounds } from "@/hooks/useSounds";

import {
  useAlternate,
  useBombs,
  useDifficulty,
  useFlip,
  useTurnSeconds,
  useWildcards,
  useWordPenalty,
} from "@/lib/settings";

import { GameState, PassReason } from "@/types/GameState";
import { HexCoord, Player } from "@/types/HexTile";

type LocalGameProps = {
  /** Optional bot player. */
  botPlayer?: Player;
};

/** The word check used when the game has a word penalty (any non-empty string is accepted). */
const hasLetters = (word: string): boolean => word !== "";

/** Game state handler. */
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
  const [wordPenalty] = useWordPenalty(mode);
  const [difficulty] = useDifficulty();
  const [turnSeconds] = useTurnSeconds(mode);
  const [penalty, setPenalty] = useState({ turn: 0, seconds: 0 });
  const play = useSounds();

  const { grid, turn, currentPlayer, wins } = state;
  const penaltySeconds = penalty.turn === turn ? penalty.seconds : 0;
  const result = getGameResult(grid);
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
        createGameState(PLAYERS[0], bombs, wildcards, wordPenalty),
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
    if (getGameResult(next.grid).over) play(bombed ? "bombOver" : "over");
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

  /** Toggles a tile in the current word. */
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
   * Takes {@link WORD_PENALTY_SECONDS} off the turn for an invalid word.
   *
   * If that is all the time left, the turn is passed as if the clock ran out.
   */
  const penalize = (): void => {
    if (secondsLeft === null || secondsLeft <= WORD_PENALTY_SECONDS) {
      handlePass();
      return;
    }

    setPenalty({ turn, seconds: penaltySeconds + WORD_PENALTY_SECONDS });
    setEvents([{ type: "invalid-word", player: currentPlayer }]);
  };

  /** Plays the selected word. */
  const handleSubmit = (): void => {
    if (result.over || !dictionary) return;

    const outcome = applyMove(
      state,
      { type: "submit", keys: [...selectedKeys] },
      dictionary,
    );
    if (outcome.ok) commit(outcome.state);
    else if (outcome.reason === "invalid-word" && state.wordPenalty) penalize();
  };

  /** Selects a tile for the bot. */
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
      isValidWord={state.wordPenalty ? hasLetters : isValidWord}
      canPlay={!result.over && !isBotTurn}
      flipped={isFlipped}
      gameOver={
        result.over && (
          <GameResult winner={result.winner} perspective={perspective}>
            <Button
              autoFocus
              className="flex-1 sm:min-w-28 sm:flex-none"
              onClick={resetGame}
            >
              PLAY AGAIN
            </Button>
          </GameResult>
        )
      }
      onSelect={handleSelect}
      onSubmit={handleSubmit}
    />
  );
}
