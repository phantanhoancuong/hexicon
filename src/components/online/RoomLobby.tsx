"use client";

import { useState } from "react";

import WordRules from "@/components/menu/WordRules";
import Seats from "@/components/online/Seats";
import {
  Button,
  SegmentedControl,
  SettingsTabs,
  Toggle,
} from "@/components/ui";

import { BOMB_RADIUS, TURN_SECONDS_OPTIONS } from "@/shared/game/options";
import type { Player } from "@/shared/game/types";
import type { PlayerInfo, RoomRules } from "@/shared/online/protocol";

import { useSounds } from "@/client/sound/useSounds";

import { explosion, help } from "@/icons";

const TURN_TIME_OPTIONS = TURN_SECONDS_OPTIONS.map((seconds) => ({
  value: seconds,
  label: `${seconds}s`,
}));

/** How long "COPIED" stays on the button, in milliseconds. */
const COPIED_MESSAGE_MS = 2000;

const ROWS_CLASS =
  "grid divide-y divide-foreground/10 border-t border-foreground/10";

type RoomLobbyProps = {
  code: string;
  /** `null` until the server has sent the state of the game room. */
  self: PlayerInfo | null;
  opponent: PlayerInfo | null;
  rules: RoomRules;
  canReady: boolean;
  message: string | null;
  onChoose: (side: Player | null) => void;
  onRuleChange: (changes: Partial<RoomRules>) => void;
  onReadyChange: (ready: boolean) => void;
};

/** Screen where the players pick sides and settings before an online game. */
export default function RoomLobby({
  code,
  self,
  opponent,
  rules,
  canReady,
  message,
  onChoose,
  onRuleChange,
  onReadyChange,
}: RoomLobbyProps) {
  const {
    alternate,
    turnSeconds,
    bombs,
    wildcards,
    wordPenaltySeconds,
    wordHint,
  } = rules;
  const [copied, setCopied] = useState<boolean>(false);
  const [tab, setTab] = useState("settings");
  const play = useSounds();

  const handleCopy = async (): Promise<void> => {
    play("select", 5);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), COPIED_MESSAGE_MS);
    } catch {}
  };

  return (
    <div className="scrollbar-soft h-full w-full overflow-y-auto">
      <div
        className={`mx-auto flex min-h-full w-full max-w-sm flex-col items-center justify-center pb-12 ${self !== null ? "md:max-w-3xl lg:max-w-4xl" : ""}`}
      >
        <div
          className={`flex w-full flex-col gap-4 ${self !== null ? "md:grid md:grid-cols-[16rem_minmax(0,1fr)] md:items-start md:gap-x-6" : ""}`}
        >
          <section className="flex shrink-0 flex-col rounded-xl border border-foreground/10 bg-card px-4 md:col-start-1 md:row-start-1">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Room code</span>
                <span className="text-2xl font-semibold tracking-[0.18em]">
                  {code}
                </span>
              </div>
              <Button
                variant="secondary"
                className="px-3 text-sm"
                onClick={handleCopy}
              >
                {copied ? "COPIED" : "COPY"}
              </Button>
            </div>

            {self !== null && (
              <div
                role="group"
                aria-label="Players"
                className="flex flex-col border-t border-foreground/10"
              >
                <div className={ROWS_CLASS}>
                  <Seats self={self} opponent={opponent} onChoose={onChoose} />
                </div>
              </div>
            )}
          </section>

          {self !== null && (
            <>
              <div className="flex shrink-0 flex-col rounded-xl border border-foreground/10 bg-card md:col-start-2 md:row-start-1">
                <div className="grid px-4">
                  <SettingsTabs
                    active={tab}
                    onChange={setTab}
                    tabs={[
                      {
                        id: "settings",
                        label: "ROOM SETTINGS",
                        heading: "ROOM SETTINGS",
                        children: (
                          <>
                            <SegmentedControl
                              plain
                              label="Turn time"
                              options={TURN_TIME_OPTIONS}
                              value={turnSeconds}
                              disabled={self.ready}
                              onChange={(value) =>
                                onRuleChange({ turnSeconds: value })
                              }
                            />
                            <Toggle
                              plain
                              label="Alternate first turn"
                              description="Players alternate going first."
                              checked={alternate}
                              disabled={self.ready}
                              onChange={(value) =>
                                onRuleChange({ alternate: value })
                              }
                            />
                            <WordRules
                              hint={wordHint}
                              penalty={wordPenaltySeconds}
                              disabled={self.ready}
                              onHintChange={(value) =>
                                onRuleChange({ wordHint: value })
                              }
                              onPenaltyChange={(value) =>
                                onRuleChange({ wordPenaltySeconds: value })
                              }
                            />
                          </>
                        ),
                      },
                      {
                        id: "special",
                        label: "SPECIAL TILES",
                        heading: "SPECIAL TILES",
                        children: (
                          <>
                            <Toggle
                              plain
                              icon={explosion}
                              label="Bomb tile"
                              description={`Capturing the bomb blasts enemy tiles within ${BOMB_RADIUS}\u00A0tiles.`}
                              checked={bombs}
                              disabled={self.ready}
                              onChange={(value) =>
                                onRuleChange({ bombs: value })
                              }
                            />
                            <Toggle
                              plain
                              icon={help}
                              label="Wildcard tile"
                              description="Wildcard can substitute for a missing letter in a word."
                              checked={wildcards}
                              disabled={self.ready}
                              onChange={(value) =>
                                onRuleChange({ wildcards: value })
                              }
                            />
                          </>
                        ),
                      },
                    ]}
                  />
                </div>
              </div>

              <div className="sticky bottom-0 z-10 -my-2 w-full bg-background py-2 md:col-start-2 md:row-start-2">
                <Button
                  size="lg"
                  variant={self.ready ? "secondary" : "primary"}
                  className="w-full"
                  disabled={!self.ready && !canReady}
                  onClick={() => {
                    play(self.ready ? "switchOff" : "confirm");
                    onReadyChange(!self.ready);
                  }}
                >
                  {self.ready ? "UNREADY" : "READY"}
                </Button>
              </div>
            </>
          )}

          <p
            role="status"
            className="min-h-10 text-center text-sm text-muted-foreground md:col-start-2 md:row-start-3"
          >
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
