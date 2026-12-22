import type { ComponentProps, ReactNode } from "react";

import GamePager from "@/components/game/GamePager";
import GameResult from "@/components/game/GameResult";
import HexGrid from "@/components/game/HexGrid";
import Scoreboard from "@/components/game/Scoreboard";
import StatusMessage from "@/components/game/StatusMessage";
import WordDisplay from "@/components/game/WordDisplay";
import { Button } from "@/components/ui";

import {
  getBombBlastKeys,
  getCapturableKeys,
  getNeutralizedKeys,
} from "@/shared/game/grid";
import { getTile, keyToCoord } from "@/shared/game/hex";

import { Perspective } from "@/client/game/perspective";
import { hasLetters, spellKeys } from "@/client/game/selection";
import {
  GameEvent,
  type GameState,
  HexCoord,
  HexTileData,
  Player,
} from "@/shared/game/types";

export type PlayedWord = {
  player: Player;
  word: string;
  keys: string[];
};

export type GameOverInfo = {
  winner: Player;
  state: GameState;
  note?: string;
  actions: ReactNode;
};

type GameBoardProps = {
  grid: HexTileData[][];
  selectedKeys: Set<string>;
  currentPlayer: Player;
  wins: Record<Player, number>;
  turn: number;
  /** Whole seconds left in the turn, or `null` when the clock is not running. */
  secondsLeft: number | null;
  turnSeconds: number;
  /** Whether the word list is ready. */
  status: ComponentProps<typeof StatusMessage>["status"];
  /** Notices to show in the status line. */
  events: GameEvent[];
  perspective?: Perspective;
  isValidWord: (word: string) => boolean;
  submitAnyWord?: boolean;
  played?: PlayedWord;
  /** If the viewer can play now. */
  canPlay: boolean;
  /** Turns the board upside down. */
  flipped: boolean;
  notice?: string;
  tileClassName?: (key: string) => string;
  footer?: ReactNode;
  gameOver?: GameOverInfo;
  onSelect: (coord: HexCoord) => void;
  onSubmit: () => void;
};

/**
 * Draws a game board:
 * 1. Scoreboard
 * 2. Notices
 * 3. Game grid
 * 4. Selected word
 * 5. Submit button
 *
 * Once the game has ended, the selected word and the submit button give way to the result, and the details of the game come with it.
 */
export default function GameBoard({
  grid,
  selectedKeys,
  currentPlayer,
  wins,
  turn,
  secondsLeft,
  turnSeconds,
  status,
  events,
  perspective,
  isValidWord,
  submitAnyWord = false,
  played,
  canPlay,
  flipped,
  notice,
  tileClassName,
  footer,
  gameOver,
  onSelect,
  onSubmit,
}: GameBoardProps) {
  const showPlayed = played !== undefined && selectedKeys.size === 0;

  const shownKeys = showPlayed ? new Set(played.keys) : selectedKeys;
  const shownPlayer = showPlayed ? played.player : currentPlayer;

  const capturableKeys = showPlayed
    ? new Set(
        played.keys.filter(
          (key) => getTile(grid, keyToCoord(key))?.status === played.player,
        ),
      )
    : getCapturableKeys(grid, selectedKeys, currentPlayer);
  const neutralizedKeys = showPlayed
    ? new Set<string>()
    : new Set([
        ...getNeutralizedKeys(grid, capturableKeys, currentPlayer),
        ...getBombBlastKeys(grid, capturableKeys, currentPlayer),
      ]);

  const selectedWord = spellKeys(grid, selectedKeys);

  const selectedIsValid = isValidWord(selectedWord);
  const word = showPlayed ? played.word : selectedWord;

  const columnClass = `flex h-full w-full flex-col items-center justify-start gap-(--gap) transition-transform duration-700 [--gap:clamp(0.5rem,1.5dvh,1rem)] motion-reduce:transition-none ${flipped ? "rotate-180" : ""}`;

  const scoreboard = (
    <Scoreboard
      wins={wins}
      currentPlayer={currentPlayer}
      turn={turn}
      secondsLeft={secondsLeft}
      turnSeconds={turnSeconds}
      perspective={perspective}
    />
  );

  const statusMessage = (
    <StatusMessage
      status={status}
      events={events}
      notice={notice}
      perspective={perspective}
    />
  );

  const hexGrid = (
    <HexGrid
      grid={grid}
      selectedKeys={shownKeys}
      capturableKeys={capturableKeys}
      currentPlayer={shownPlayer}
      neutralizedKeys={neutralizedKeys}
      tileClassName={tileClassName}
      gameOver={gameOver !== undefined}
      onSelect={onSelect}
    />
  );

  if (gameOver) {
    return (
      <GamePager
        scoreboard={scoreboard}
        status={statusMessage}
        grid={hexGrid}
        flipped={flipped}
        state={gameOver.state}
        perspective={perspective}
      >
        <GameResult
          winner={gameOver.winner}
          perspective={perspective}
          note={gameOver.note}
        >
          {gameOver.actions}
        </GameResult>
      </GamePager>
    );
  }

  return (
    <div className="flex h-full w-full max-w-xl justify-center">
      <div className={columnClass}>
        {scoreboard}

        {statusMessage}

        {hexGrid}

        <div className="w-full shrink-0">
          <WordDisplay
            word={word}
            isValid={showPlayed || selectedIsValid}
            invalidWord={events.find((event) => event.type === "invalid-word")}
          >
            {!footer && (
              <Button
                className="w-full shrink-0 sm:w-auto sm:min-w-28"
                onClick={onSubmit}
                disabled={
                  !canPlay ||
                  !(submitAnyWord ? hasLetters(selectedWord) : selectedIsValid)
                }
              >
                SUBMIT
              </Button>
            )}
          </WordDisplay>
        </div>

        {footer}
      </div>
    </div>
  );
}
