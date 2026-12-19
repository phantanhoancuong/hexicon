import { PLAYERS } from "@/game/constants";
import { Perspective, playerName } from "@/game/names";

import { getDefinitionUrl } from "@/lib/dictionaryLoader";

import type { GameState } from "@/types/GameState";

type GameWordsProps = {
  state: GameState;
  perspective?: Perspective;
  titled?: boolean;
};

const WORD_LINK_CLASS =
  "hit-area text-sm font-semibold tracking-wide underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground";

export default function GameWords({
  state,
  perspective,
  titled = true,
}: GameWordsProps) {
  return (
    <section aria-label="Words" className="flex flex-col">
      <h2
        className={
          titled
            ? "pt-3.5 pb-2.5 text-xs font-semibold tracking-widest text-muted-foreground"
            : "sr-only"
        }
      >
        WORDS
      </h2>
      <div
        className={`grid divide-y divide-foreground/10 ${titled ? "border-t border-foreground/10" : ""}`}
      >
        {PLAYERS.map((player) => {
          const words = [
            ...new Set(
              state.words
                .filter((entry) => entry.player === player)
                .map((entry) => entry.word),
            ),
          ];

          return (
            <section key={player} className="flex flex-col gap-2 py-3.5">
              <h3 className="text-xs font-semibold tracking-widest text-muted-foreground">
                {playerName(player, perspective).toUpperCase()}
              </h3>
              {words.length === 0 ? (
                <p className="text-sm text-muted-foreground">No words</p>
              ) : (
                <ul className="flex flex-wrap gap-x-5 gap-y-0.5">
                  {words.map((word) => (
                    <li key={word} className="flex h-8 items-center">
                      <a
                        href={getDefinitionUrl(word)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={WORD_LINK_CLASS}
                      >
                        {word}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
