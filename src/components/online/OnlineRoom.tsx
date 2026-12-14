"use client";

import OnlineGame from "@/components/game/OnlineGame";
import { useRegisterRoomExit } from "@/components/layout/RoomExitProvider";
import RoomLobby from "@/components/online/RoomLobby";
import { buttonClass } from "@/components/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

import {
  DEFAULT_ALTERNATE,
  DEFAULT_BOMBS,
  DEFAULT_WILDCARDS,
  DEFAULT_WORD_PENALTY,
  TURN_SECONDS,
} from "@/game/constants";
import { playerName } from "@/game/names";

import {
  useOnlineRoom,
  type ConnectionStatus,
  type OnlineError,
  type RoomView,
} from "@/hooks/useOnlineRoom";

import { normalizeRoomCode } from "@/online/roomCode";

/** Maps internal server error messages to readable messages for the players. */
const ERROR_MESSAGE: Record<OnlineError, string> = {
  "room-not-found": "There is no game room with that code.",
  "room-full": "This game room already has two players.",
  replaced: "You joined this game room from another tab. Use that one.",
  "invalid-message": "Something went wrong. Try refreshing the page.",
};

/**
 * Describes what is happening in the game room.
 *
 * @param status - How the connection to the game room is.
 * @param room - The latest state of the game room, `null` before receiving the processed state.
 * @returns The text to show to the player.
 */
const describeRoom = (
  status: ConnectionStatus,
  room: RoomView | null,
): string | null => {
  if (status === "reconnecting") return "Connection lost. Reconnecting...";
  if (status !== "joined" || room === null) return "Connecting...";

  const { self, opponent } = room;
  if (
    opponent?.connected === true &&
    self.side !== null &&
    self.side === opponent.side
  ) {
    const side = playerName(self.side).toUpperCase();
    return opponent.ready
      ? `Your opponent is ready as ${side}. Pick the other side.`
      : `You both picked ${side}. Only one of you can be ready.`;
  }
  return null;
};

function Problem({ message }: { message: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 pb-12">
      <p role="alert" className="max-w-xs text-center">
        {message}
      </p>
      <Link
        href="/"
        className={buttonClass({
          variant: "secondary",
          size: "lg",
          className: "w-full max-w-xs",
        })}
      >
        BACK
      </Link>
    </div>
  );
}

/** Screen for a online game room. */
export default function OnlineRoom({ code }: { code: string }) {
  const normalized = normalizeRoomCode(code);
  const router = useRouter();
  const {
    status,
    room,
    game,
    opponentSelection,
    error,
    chooseSide,
    setReady,
    setAlternate,
    setTurnSeconds,
    setBombs,
    setWildcards,
    setWordPenalty,
    submit,
    select,
    leave,
  } = useOnlineRoom(normalized);

  const handleLeave = useCallback((): void => {
    leave();
    router.push("/");
  }, [leave, router]);
  const inLobby = room !== null && !(room.inGame && game !== null);
  useRegisterRoomExit(inLobby ? handleLeave : null);

  if (normalized === null)
    return <Problem message="You've entered an invalid room code." />;
  if (status === "closed" && error !== null)
    return <Problem message={ERROR_MESSAGE[error]} />;

  if (room?.inGame === true && game !== null)
    return (
      <OnlineGame
        game={game}
        room={room}
        opponentSelection={opponentSelection}
        connected={status === "joined"}
        onSubmit={submit}
        onSelectionChange={select}
        onPlayAgain={() => setReady(true)}
        onLeave={handleLeave}
      />
    );

  const {
    self,
    opponent,
    alternate,
    turnSeconds,
    bombs,
    wildcards,
    wordPenalty,
  } = room ?? {
    self: null,
    opponent: null,
    alternate: DEFAULT_ALTERNATE,
    turnSeconds: TURN_SECONDS,
    bombs: DEFAULT_BOMBS,
    wildcards: DEFAULT_WILDCARDS,
    wordPenalty: DEFAULT_WORD_PENALTY,
  };
  const canReady =
    self !== null &&
    self.side !== null &&
    !(opponent?.ready === true && opponent.side === self.side);

  return (
    <RoomLobby
      code={normalized}
      self={self}
      opponent={opponent}
      alternate={alternate}
      turnSeconds={turnSeconds}
      bombs={bombs}
      wildcards={wildcards}
      wordPenalty={wordPenalty}
      canReady={canReady}
      message={describeRoom(status, room)}
      onChoose={chooseSide}
      onAlternateChange={setAlternate}
      onTurnSecondsChange={setTurnSeconds}
      onBombsChange={setBombs}
      onWildcardsChange={setWildcards}
      onWordPenaltyChange={setWordPenalty}
      onReadyChange={setReady}
    />
  );
}
