"use client";

import { useEffect, useRef, useState } from "react";

import GameBoard from "@/components/game/GameBoard";
import { Button } from "@/components/ui";

import { Perspective } from "@/client/game/perspective";
import { hasLetters, spellKeys, toggleKey } from "@/client/game/selection";
import { getGameOutcome, isSelectable } from "@/shared/game/grid";
import { coordToKey, getTile } from "@/shared/game/hex";

import { useDictionary } from "@/client/dictionary/useDictionary";
import { useDeadlineCountdown } from "@/client/game/useCountdown";
import { useNoticeEvents } from "@/client/game/useNoticeEvents";
import type { GameView, RoomView } from "@/client/online/useOnlineRoom";
import { useSounds } from "@/client/sound/useSounds";
import { useMarkHelpSeen } from "@/client/tutorial/progress";

import { HexCoord } from "@/shared/game/types";

type OnlineGameProps = {
  game: GameView;
  room: RoomView;
  opponentSelection: string[];
  connected: boolean;
  onSubmit: (keys: string[]) => void;
  onSelectionChange: (keys: string[]) => void;
  onPlayAgain: () => void;
  onLeave: () => void;
};

const describeRematch = ({ self, opponent }: RoomView): string => {
  if (opponent === null || !opponent.connected)
    return "Your opponent disconnected";
  if (self.ready) return "Waiting for your opponent";
  if (opponent.ready) return "Your opponent wants to play again";
  return "";
};

export default function OnlineGame({
  game,
  room,
  opponentSelection,
  connected,
  onSubmit,
  onSelectionChange,
  onPlayAgain,
  onLeave,
}: OnlineGameProps) {
  const { state, you, turnEndsAt } = game;
  const { grid, turn, currentPlayer, wins } = state;

  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const [shownTurn, setShownTurn] = useState(turn);
  const [events, setEvents] = useNoticeEvents();
  const { status, isValidWord } = useDictionary();
  const secondsLeft = useDeadlineCountdown(turnEndsAt, room.turnSeconds);
  const play = useSounds();
  const soundedTurn = useRef(turn);
  const soundedGame = useRef(game);

  const perspective: Perspective = { kind: "online", you };
  const result = getGameOutcome(grid);
  const isMyTurn = currentPlayer === you && !result.over && connected;

  const isTheirTurn = currentPlayer !== you && !result.over;

  if (shownTurn !== turn) {
    setShownTurn(turn);
    setSelectedKeys(new Set());
    setEvents(state.events);
  }

  const [shownGame, setShownGame] = useState(game);
  if (shownGame !== game) {
    setShownGame(game);
    if (game.penalized)
      setEvents([{ type: "invalid-word", player: currentPlayer }]);
  }

  useMarkHelpSeen();

  useEffect(() => {
    if (soundedTurn.current === turn) return;
    soundedTurn.current = turn;

    const bombed = state.events.some((event) => event.type === "bomb");
    if (result.over) play(bombed ? "bombOver" : "over");
    else if (bombed) play("bomb");
    else if (state.events.some((event) => event.type === "wildcard"))
      play("wildcard");
    else if (currentPlayer === you) play("turn");
    else if (state.events.some((event) => event.type === "played"))
      play("play");
  }, [turn, result.over, currentPlayer, you, state.events, play]);

  useEffect(() => {
    if (soundedGame.current === game) return;
    soundedGame.current = game;

    if (game.penalized) play("penalty");
  }, [game, play]);

  const handleSelect = (coord: HexCoord): void => {
    if (!isMyTurn) return;

    const tile = getTile(grid, coord);
    if (!tile || !isSelectable(tile)) return;

    const key = coordToKey(coord);
    if (!selectedKeys.has(key)) play("select", selectedKeys.size);
    const next = toggleKey(selectedKeys, key);

    setSelectedKeys(next);
    onSelectionChange([...next]);
  };

  const handleSubmit = (): void => {
    if (!isMyTurn) return;
    if (
      state.wordPenaltySeconds === 0 &&
      !isValidWord(spellKeys(grid, selectedKeys))
    ) {
      setEvents([{ type: "invalid-word", player: currentPlayer }]);
      return;
    }
    onSubmit([...selectedKeys]);
  };

  return (
    <GameBoard
      grid={grid}
      selectedKeys={isTheirTurn ? new Set(opponentSelection) : selectedKeys}
      currentPlayer={result.over ? result.winner : currentPlayer}
      wins={wins}
      turn={turn}
      secondsLeft={secondsLeft}
      turnSeconds={room.turnSeconds}
      status={status}
      events={events}
      perspective={perspective}
      isValidWord={
        state.wordHint && state.wordPenaltySeconds === 0
          ? isValidWord
          : hasLetters
      }
      submitAnyWord={state.wordPenaltySeconds > 0 || !state.wordHint}
      canPlay={isMyTurn}
      flipped={false}
      gameOver={
        result.over
          ? {
              winner: result.winner,
              state,
              note: describeRematch(room),
              actions: (
                <>
                  <Button variant="secondary" onClick={onLeave}>
                    LEAVE ROOM
                  </Button>
                  <Button
                    autoFocus
                    className="flex-1 sm:min-w-28 sm:flex-none"
                    disabled={room.self.ready}
                    onClick={onPlayAgain}
                  >
                    PLAY AGAIN
                  </Button>
                </>
              ),
            }
          : undefined
      }
      onSelect={handleSelect}
      onSubmit={handleSubmit}
    />
  );
}
