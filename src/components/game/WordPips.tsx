"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { HEX_CLIP } from "@/components/game/HexTile";

import { PLAYERS } from "@/game/constants";

import { getDefinitionUrl } from "@/lib/dictionaryLink";
import { PLAYER_TAG_CLASS } from "@/lib/tileStyles";

import type { Player } from "@/types/HexTile";

type WordPipsProps = {
  words: Record<Player, string | null>;
};

const MAX_PIP_HEIGHT = 1.25;

const MIN_PIP_HEIGHT = 1;

const PIP_RATIO = 2 / Math.sqrt(3);

const STEP_RATIO = 0.75;

const wordWidth = (length: number): number =>
  PIP_RATIO * (STEP_RATIO * (length - 1) + 1);

const LINK_UNDERLINE_CLASS: Record<Player, string> = {
  1: "decoration-player-1",
  2: "decoration-player-2",
};

type WordRowProps = {
  player: Player;
  word: string | null;
  height: number;
  asLink: boolean;
};

function WordRow({ player, word, height, asLink }: WordRowProps) {
  const letters = word === null ? [] : [...word];

  return (
    <div className="flex min-h-[1.875rem] items-center">
      {word === null ? (
        <span className="text-sm text-muted-foreground">
          <span aria-hidden>-</span>
          <span className="sr-only">No words</span>
        </span>
      ) : asLink ? (
        <a
          href={getDefinitionUrl(word)}
          target="_blank"
          rel="noopener noreferrer"
          className={`hit-area text-sm font-semibold tracking-wide wrap-anywhere underline decoration-2 underline-offset-4 transition hover:brightness-110 ${LINK_UNDERLINE_CLASS[player]}`}
        >
          {word}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        <a
          href={getDefinitionUrl(word)}
          target="_blank"
          rel="noopener noreferrer"
          className="group hit-area relative block shrink-0"
          style={{
            width: `${wordWidth(letters.length) * height}rem`,
            height: `${(letters.length > 1 ? 1.5 : 1) * height}rem`,
          }}
        >
          <span className="sr-only">{word} (opens in a new tab)</span>
          {letters.map((letter, index) => (
            <span
              key={index}
              aria-hidden
              className={`absolute flex scale-95 items-center justify-center leading-none font-bold transition group-hover:brightness-110 ${PLAYER_TAG_CLASS[player]}`}
              style={{
                left: `${index * STEP_RATIO * PIP_RATIO * height}rem`,
                top: `${index % 2 === 1 ? height / 2 : 0}rem`,
                width: `${PIP_RATIO * height}rem`,
                height: `${height}rem`,
                fontSize: `${height * 0.55}rem`,
                clipPath: HEX_CLIP,
              }}
            >
              {letter}
            </span>
          ))}
        </a>
      )}
    </div>
  );
}

export default function WordPips({ words }: WordPipsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState<number | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (container === null) {
      return;
    }

    const observer = new ResizeObserver(() => {
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      setAvailable(container.clientWidth / rem);
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const longest = Math.max(
    1,
    ...PLAYERS.map((player) => [...(words[player] ?? "")].length),
  );
  const height =
    available === null
      ? MAX_PIP_HEIGHT
      : Math.min(MAX_PIP_HEIGHT, available / wordWidth(longest));

  return (
    <div ref={containerRef} className="@container flex flex-col gap-0.5">
      {PLAYERS.map((player) => (
        <WordRow
          key={player}
          player={player}
          word={words[player]}
          height={height}
          asLink={height < MIN_PIP_HEIGHT}
        />
      ))}
    </div>
  );
}
