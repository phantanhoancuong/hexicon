import { HEX_CLIP } from "@/components/game/HexTile";

import { isYou, Perspective, playerName } from "@/client/game/perspective";

import { PLAYER_TAG_CLASS } from "@/client/game/styles";

import { Player } from "@/shared/game/types";

type WinnerLabelProps = {
  winner: Player;
  perspective?: Perspective;
};

export default function WinnerLabel({ winner, perspective }: WinnerLabelProps) {
  return (
    <>
      <span
        aria-hidden
        className={`aspect-[2/1.732] h-4 shrink-0 ${PLAYER_TAG_CLASS[winner]}`}
        style={{ clipPath: HEX_CLIP }}
      />
      <span>
        {playerName(winner, perspective)}{" "}
        {isYou(winner, perspective) ? "win" : "wins"}
      </span>
    </>
  );
}
