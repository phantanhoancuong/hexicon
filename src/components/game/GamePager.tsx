"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import DetailsPanel from "@/components/game/DetailsPanel";
import GameSummary from "@/components/game/GameSummary";
import GameWords from "@/components/game/GameWords";
import PagerTabs from "@/components/game/PagerTabs";

import { Perspective } from "@/client/game/perspective";

import { useReducedMotion } from "@/client/ui/useReducedMotion";

import type { GameState } from "@/shared/game/types";

const PAGES = ["Board", "Summary", "Words"] as const;

const LAST_PAGE = PAGES.length - 1;

type GamePagerProps = {
  scoreboard: ReactNode;
  status: ReactNode;
  grid: ReactNode;
  flipped: boolean;
  state: GameState;
  perspective?: Perspective;
  children: ReactNode;
};

const CARD_CLASS =
  "relative overflow-y-auto rounded-xl border border-foreground/10 bg-card pb-1.5 scrollbar-none [&::-webkit-scrollbar]:hidden";

export default function GamePager({
  scoreboard,
  status,
  grid,
  flipped,
  state,
  perspective,
  children,
}: GamePagerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [seenSummary, setSeenSummary] = useState(false);
  if (page > 0 && !seenSummary) setSeenSummary(true);
  const reducedMotion = useReducedMotion();

  const handleScroll = (): void => {
    const list = listRef.current;
    if (!list) return;

    const offsets = [...list.children].map(
      (child) => (child as HTMLElement).offsetLeft,
    );
    setPage(
      offsets.reduce(
        (nearest, offset, index) =>
          Math.abs(offset - list.scrollLeft) <
          Math.abs(offsets[nearest] - list.scrollLeft)
            ? index
            : nearest,
        0,
      ),
    );
  };

  const showPage = (index: number): void => {
    const slot = listRef.current?.children[index] as HTMLElement | undefined;
    if (!slot) return;

    listRef.current?.scrollTo({
      left: slot.offsetLeft,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight" && page < LAST_PAGE) showPage(page + 1);
      else if (event.key === "ArrowLeft" && page > 0) showPage(page - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="flex h-full w-full max-w-xl flex-col gap-(--gap) [--details-width:22rem] [--gap:clamp(0.5rem,1.5dvh,1rem)] motion-reduce:animate-none lg:grid lg:max-w-5xl lg:animate-[details-col_0.4s_ease-out] lg:grid-cols-[minmax(0,36rem)_var(--details-col)] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:justify-center lg:gap-x-0 lg:[--details-col:calc(var(--details-width)_+_2rem)] xl:max-w-264 xl:[--details-width:28rem]">
      <div
        className={`flex w-full flex-col items-center gap-(--gap) transition-transform duration-700 motion-reduce:transition-none lg:col-span-2 lg:row-start-1 lg:max-w-xl lg:justify-self-center ${flipped ? "rotate-180" : ""}`}
      >
        {scoreboard}
        <div className="w-full max-lg:sr-only">{status}</div>
      </div>
      <div className="flex h-8 shrink-0 animate-[rise-in_0.3s_ease-out] items-center justify-center motion-reduce:animate-none lg:hidden">
        <PagerTabs
          labels={PAGES}
          page={page}
          marked={seenSummary ? [] : [1]}
          onSelect={showPage}
        />
      </div>
      <div
        ref={listRef}
        onScroll={handleScroll}
        className="relative flex min-h-0 flex-1 snap-x snap-mandatory scrollbar-none gap-2 overflow-x-auto overscroll-x-contain lg:contents [&::-webkit-scrollbar]:hidden"
      >
        <section
          aria-label="Board"
          className="flex h-full w-full shrink-0 snap-start snap-always flex-col lg:contents"
        >
          <div
            className={`flex min-h-0 w-full flex-1 flex-col transition-transform duration-700 motion-reduce:transition-none lg:col-start-1 lg:row-start-2 ${flipped ? "rotate-180" : ""}`}
          >
            {grid}
          </div>
        </section>
        <div className="flex h-full w-full shrink-0 snap-start snap-always lg:hidden">
          <div className={`max-h-full w-full self-center px-4 ${CARD_CLASS}`}>
            <GameSummary state={state} perspective={perspective} />
          </div>
        </div>
        <div className="flex h-full w-full shrink-0 snap-start snap-always lg:hidden">
          <div className={`max-h-full w-full self-center px-4 ${CARD_CLASS}`}>
            <GameWords state={state} perspective={perspective} />
          </div>
        </div>
      </div>
      <div className="hidden max-h-full min-w-0 self-center overflow-hidden pl-8 lg:col-start-2 lg:row-start-2 lg:flex">
        <div className="flex min-h-0 animate-[details-in_0.4s_ease-out] motion-reduce:animate-none">
          <DetailsPanel state={state} perspective={perspective} />
        </div>
      </div>
      <div className="w-full shrink-0 animate-[rise-in_0.3s_ease-out] self-center motion-reduce:animate-none lg:col-span-2 lg:row-start-3 lg:max-w-xl lg:justify-self-center">
        {children}
      </div>
    </div>
  );
}
