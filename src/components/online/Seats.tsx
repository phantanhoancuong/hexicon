import { HEX_CLIP } from "@/components/game/HexTile";

import { PLAYERS } from "@/game/constants";
import { playerName } from "@/game/names";

import { useSounds } from "@/hooks/useSounds";

import type { Player } from "@/types/HexTile";
import type { PlayerInfo } from "@/types/Online";

type SeatsProps = {
  self: PlayerInfo;
  opponent: PlayerInfo | null;
  onChoose: (side: Player | null) => void;
};

const HEX_CLASS = "inline-block aspect-[1.1547] w-6 shrink-0";

const SIDE_COLOR_CLASS: Record<Player, string> = {
  1: "bg-player-1",
  2: "bg-player-2",
};

const SIDE_PICKED_CLASS: Record<Player, string> = {
  1: "border-player-1 bg-player-1/15",
  2: "border-player-2 bg-player-2/15",
};

function SideHex({ side, dim = false }: { side: Player; dim?: boolean }) {
  return (
    <span
      aria-hidden
      className={`${HEX_CLASS} ${SIDE_COLOR_CLASS[side]} ${dim ? "opacity-60" : ""}`}
      style={{ clipPath: HEX_CLIP }}
    />
  );
}

function Status({ info }: { info: PlayerInfo }) {
  return (
    <span
      className={`inline-flex h-7 items-center rounded px-2.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase ${
        info.ready
          ? "bg-accent text-accent-foreground"
          : "bg-foreground/10 text-muted-foreground"
      }`}
    >
      {info.ready ? "Ready" : "Not ready"}
    </span>
  );
}

export default function Seats({ self, opponent, onChoose }: SeatsProps) {
  const play = useSounds();
  const seated = opponent !== null && opponent.connected ? opponent : null;

  return (
    <>
      <div className="flex flex-col gap-3 py-3">
        <div className="flex min-h-7 items-center justify-between gap-3">
          <span className="font-semibold">You</span>
          <Status info={self} />
        </div>
        <div
          role="group"
          aria-label="Your side"
          className="grid grid-cols-2 gap-2"
        >
          {PLAYERS.map((side) => {
            const picked = self.side === side;
            return (
              <button
                key={side}
                type="button"
                aria-pressed={picked}
                disabled={self.ready}
                onClick={() => {
                  play("select", picked ? 0 : side);
                  onChoose(picked ? null : side);
                }}
                className={`flex h-12 touch-target min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border-2 px-1.5 text-sm font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${
                  picked
                    ? `${SIDE_PICKED_CLASS[side]} text-foreground`
                    : "border-border text-muted-foreground"
                }`}
              >
                <SideHex side={side} dim={!picked} />
                {playerName(side)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 py-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span
            className={`flex items-center gap-2 font-semibold ${seated === null ? "text-muted-foreground" : ""}`}
          >
            <span
              aria-hidden
              className={`size-2 rounded-full ${seated === null ? "bg-foreground/20" : "bg-accent"}`}
            />
            Opponent
          </span>
          <span className="flex min-h-5.25 items-center gap-2 text-sm text-muted-foreground">
            {seated === null ? (
              <>
                <span
                  aria-hidden
                  className={`${HEX_CLASS} bg-foreground/10`}
                  style={{ clipPath: HEX_CLIP }}
                />
                <span className="sr-only">Empty seat</span>
              </>
            ) : seated.side === null ? (
              "Choosing a side"
            ) : (
              <>
                <SideHex side={seated.side} />
                {playerName(seated.side)}
              </>
            )}
          </span>
        </div>
        {seated !== null && (
          <span className="shrink-0">
            <Status info={seated} />
          </span>
        )}
      </div>
    </>
  );
}
