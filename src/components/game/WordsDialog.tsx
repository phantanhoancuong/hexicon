"use client";

import { HEX_CLIP } from "@/components/game/HexTile";
import { Dialog, Icon } from "@/components/ui";

import { PLAYERS } from "@/game/constants";
import { Perspective, playerName } from "@/game/names";

import { close } from "@/icons";
import { getDefinitionUrl } from "@/lib/dictionaryLink";
import { PLAYER_TAG_CLASS } from "@/lib/tileStyles";

import type { PlayedWord } from "@/types/GameState";
import type { Player } from "@/types/HexTile";

type WordsDialogProps = {
  words: PlayedWord[];
  perspective?: Perspective;
  onClose: () => void;
};

const WORD_CLASS: Record<Player, string> = {
  1: "border-player-1/40 bg-player-1/15 hover:bg-player-1/30",
  2: "border-player-2/40 bg-player-2/15 hover:bg-player-2/30",
};

/** Lists the words of a game, and links each word to its wiktionary page. */
export default function WordsDialog({
  words,
  perspective,
  onClose,
}: WordsDialogProps) {
  return (
    <Dialog
      labelledBy="words-title"
      describedBy="words-hint"
      onClose={onClose}
      wide
      className="gap-2"
    >
      {(closeDialog) => (
        <>
          <div className="flex items-center justify-between">
            <h2 id="words-title" className="text-lg font-semibold">
              Words
            </h2>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close words"
              className="-mr-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <Icon src={close} className="size-6" />
            </button>
          </div>
          <p id="words-hint" className="sr-only">
            Select a word to look it up in a new tab.
          </p>
          <div className="grid divide-y divide-foreground/10 border-t border-foreground/10">
            {PLAYERS.map((player) => {
              const playerWords = [
                ...new Set(
                  words.filter((w) => w.player === player).map((w) => w.word),
                ),
              ];

              return (
                <section key={player} className="flex flex-col gap-2.5 py-3.5">
                  <h3 className="flex items-center gap-2 text-xs font-semibold tracking-widest text-muted-foreground">
                    <span
                      aria-hidden
                      className={`aspect-[2/1.732] h-3 shrink-0 ${PLAYER_TAG_CLASS[player]}`}
                      style={{ clipPath: HEX_CLIP }}
                    />
                    {playerName(player, perspective).toUpperCase()}
                  </h3>
                  {playerWords.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No words</p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {playerWords.map((word) => (
                        <li key={word}>
                          <a
                            href={getDefinitionUrl(word)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`hit-area flex h-8 items-center rounded-md border px-2.5 text-sm font-semibold tracking-wide transition-colors ${WORD_CLASS[player]}`}
                          >
                            {word}
                            <span className="sr-only">
                              {" "}
                              (opens in a new tab)
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </Dialog>
  );
}
