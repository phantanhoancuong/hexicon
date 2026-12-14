"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type RoomExit = { leave: () => void } | null;

const ExitContext = createContext<RoomExit>(null);
const SetExitContext = createContext<Dispatch<SetStateAction<RoomExit>>>(
  () => {},
);

export function RoomExitProvider({ children }: { children: ReactNode }) {
  const [exit, setExit] = useState<RoomExit>(null);

  return (
    <SetExitContext value={setExit}>
      <ExitContext value={exit}>{children}</ExitContext>
    </SetExitContext>
  );
}

export const useRoomExit = (): RoomExit => useContext(ExitContext);

export function useRegisterRoomExit(leave: (() => void) | null): void {
  const setExit = useContext(SetExitContext);

  useEffect(() => {
    if (leave === null) return;
    setExit({ leave });
    return () => setExit(null);
  }, [leave, setExit]);
}
