import { useCallback, useEffect, useRef, useState } from "react";

import PartySocket from "partysocket";

import type { TurnSeconds } from "@/game/constants";

import { getServerHost, isServerSecure } from "@/lib/online/server";
import { clearSession, loadSession, saveSession } from "@/lib/online/session";
import {
  useAlternate,
  useBombs,
  useTurnSeconds,
  useWildcards,
  useWordPenalty,
} from "@/lib/settings";
import { CLOSE_REPLACED } from "@/online/closeCodes";

import type { GameState } from "@/types/GameState";
import type { Player } from "@/types/HexTile";
import type { ClientMessage, ServerError, ServerMessage } from "@/types/Online";

/** Connection status to the game room. */
export type ConnectionStatus =
  "connecting" | "joined" | "reconnecting" | "closed";

/**
 * Latest state of the room.
 *
 * Includes the player's info and their opponent's info.
 */
export type RoomView = Extract<ServerMessage, { type: "room" }>;

/** The latest game states viewable to a player. */
export type GameView = {
  state: GameState;
  /** The side the player plays. */
  you: Player;
  /** When the current turn runs out, in milliseconds, or `null` once the game is over. */
  turnEndsAt: number | null;
  /** `true` if this update is because the current player submitted an invalid word and lost time. */
  penalized: boolean;
};

/** Why the player was denied entry to a game room. */
export type OnlineError = ServerError | "replaced";

/** What the socket gives to the hook's callbacks: sending a message, and leaving the room. */
type Controls = { send: (message: ClientMessage) => void; leave: () => void };

/**
 * Connects to an online game room, joins it, and maintains it.
 *
 * The socket reconnects by itself. Therefore, each time it opens the hook sends `join` with the token saved for this room, so the player comes back as the same `Player`.
 *
 * The hook does not proceed when:
 * - `status` is `closed`.
 * - The room is full.
 * - The player has joined from another tab.
 *
 * Note: The state starts over when the component that uses the hook is created again, so give that component `key={code}`.
 *
 * @param code - The room code, or `null` when disconnected.
 * @returns The connection `status`, the latest `room` state, or `error` if the connection is closed.
 */
export const useOnlineRoom = (code: string | null) => {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [room, setRoom] = useState<RoomView | null>(null);
  const [game, setGame] = useState<GameView | null>(null);
  const [opponentSelection, setOpponentSelection] = useState<string[]>([]);
  const [error, setError] = useState<OnlineError | null>(null);
  const [alternate, setOwnAlternate] = useAlternate("online");
  const alternateRef = useRef(alternate);
  const [turnSeconds, setOwnTurnSeconds] = useTurnSeconds("online");
  const turnSecondsRef = useRef(turnSeconds);
  const [bombs, setOwnBombs] = useBombs("online");
  const bombsRef = useRef(bombs);
  const [wildcards, setOwnWildcards] = useWildcards("online");
  const wildcardsRef = useRef(wildcards);
  const [wordPenalty, setOwnWordPenalty] = useWordPenalty("online");
  const wordPenaltyRef = useRef(wordPenalty);
  const controlsRef = useRef<Controls | null>(null);

  // Lets the socket read the latest rule when it reconnects, without restarting it.
  useEffect(() => {
    alternateRef.current = alternate;
    turnSecondsRef.current = turnSeconds;
    bombsRef.current = bombs;
    wildcardsRef.current = wildcards;
    wordPenaltyRef.current = wordPenalty;
  }, [alternate, turnSeconds, bombs, wildcards, wordPenalty]);

  useEffect(() => {
    if (code === null) return;

    let stopped = false;

    const socket = new PartySocket({
      host: getServerHost(),
      protocol: isServerSecure() ? "wss" : "ws",
      party: "main",
      room: code,
    });

    const sendMessage = (message: ClientMessage) =>
      socket.send(JSON.stringify(message));

    const stop = (reason: OnlineError) => {
      stopped = true;
      setError(reason);
      setStatus("closed");
      socket.close();
    };

    controlsRef.current = {
      send: sendMessage,
      leave: () => {
        sendMessage({ type: "leave" });
        clearSession();
        stopped = true;
        socket.close();
      },
    };

    socket.addEventListener("open", () => {
      if (stopped) return;
      const session = loadSession();
      const token = session?.code === code ? session.token : null;
      sendMessage({
        type: "join",
        token,
        alternate: alternateRef.current,
        turnSeconds: turnSecondsRef.current,
        bombs: bombsRef.current,
        wildcards: wildcardsRef.current,
        wordPenalty: wordPenaltyRef.current,
      });
    });

    socket.addEventListener("message", (event) => {
      if (stopped) return;

      let message: ServerMessage;
      try {
        message = JSON.parse(String(event.data)) as ServerMessage;
      } catch {
        return;
      }

      switch (message.type) {
        case "welcome":
          saveSession({ code, token: message.token });
          setStatus("joined");
          return;
        case "room":
          setRoom(message);
          if (!message.inGame) setGame(null);
          return;
        case "selection":
          setOpponentSelection(message.keys);
          return;
        case "game":
          setOpponentSelection((prev) => (prev.length === 0 ? prev : []));
          setGame({
            state: message.state,
            you: message.you,
            turnEndsAt:
              message.turnEndsInMs === null
                ? null
                : Date.now() + message.turnEndsInMs,
            penalized: message.penalized,
          });
          return;
        case "error":
          if (
            message.reason === "room-not-found" ||
            message.reason === "room-full"
          ) {
            clearSession();
            stop(message.reason);
          } else {
            setError(message.reason);
          }
          return;
      }
    });

    socket.addEventListener("close", (event) => {
      if (stopped) return;
      if (event.code === CLOSE_REPLACED) {
        stop("replaced");
        return;
      }
      setStatus("reconnecting");
    });

    return () => {
      stopped = true;
      controlsRef.current = null;
      socket.close();
    };
  }, [code]);

  const chooseSide = useCallback((side: Player | null) => {
    controlsRef.current?.send({ type: "choose-side", side });
  }, []);

  const setReady = useCallback((ready: boolean) => {
    controlsRef.current?.send({ type: "set-ready", ready });
  }, []);

  const setAlternate = useCallback(
    (value: boolean) => {
      setOwnAlternate(value);
      controlsRef.current?.send({ type: "set-alternate", alternate: value });
    },
    [setOwnAlternate],
  );

  const setTurnSeconds = useCallback(
    (value: TurnSeconds) => {
      setOwnTurnSeconds(value);
      controlsRef.current?.send({
        type: "set-turn-seconds",
        turnSeconds: value,
      });
    },
    [setOwnTurnSeconds],
  );

  const setBombs = useCallback(
    (value: boolean) => {
      setOwnBombs(value);
      controlsRef.current?.send({ type: "set-bombs", bombs: value });
    },
    [setOwnBombs],
  );

  const setWildcards = useCallback(
    (value: boolean) => {
      setOwnWildcards(value);
      controlsRef.current?.send({ type: "set-wildcards", wildcards: value });
    },
    [setOwnWildcards],
  );

  const setWordPenalty = useCallback(
    (value: boolean) => {
      setOwnWordPenalty(value);
      controlsRef.current?.send({
        type: "set-word-penalty",
        wordPenalty: value,
      });
    },
    [setOwnWordPenalty],
  );

  const submit = useCallback((keys: string[]) => {
    controlsRef.current?.send({ type: "submit", keys });
  }, []);

  const select = useCallback((keys: string[]) => {
    controlsRef.current?.send({ type: "select", keys });
  }, []);

  const leave = useCallback(() => {
    controlsRef.current?.leave();
  }, []);

  return {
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
  };
};
