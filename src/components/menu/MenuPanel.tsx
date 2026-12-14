"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";

import AlternateOption from "@/components/menu/AlternateOption";
import AutoFlipSwitch from "@/components/menu/AutoFlipSwitch";
import BombOption from "@/components/menu/BombOption";
import CreateRoomButton from "@/components/menu/CreateRoomButton";
import DifficultySelect from "@/components/menu/DifficultySelect";
import FirstTimePrompt from "@/components/menu/FirstTimePrompt";
import JoinRoom from "@/components/menu/JoinRoom";
import TurnTimeSelect from "@/components/menu/TurnTimeSelect";
import WildcardOption from "@/components/menu/WildcardOption";
import WordPenaltyOption from "@/components/menu/WordPenaltyOption";

import { buttonClass, Icon, SettingsTabs } from "@/components/ui";
import { globe, group, robot } from "@/icons";

import type { Mode } from "@/game/mode";

import { useMounted } from "@/hooks/useMounted";
import { useSounds } from "@/hooks/useSounds";

import { useMode } from "@/lib/settings";
import { useHelpSeen } from "@/lib/tutorialProgress";

const MODE_BUTTONS: {
  mode: Mode;
  label: string;
  icon: typeof group;
  heading: string;
  options: ReactNode;
  special?: ReactNode;
}[] = [
  {
    mode: "online",
    label: "online",
    icon: globe,
    heading: "JOIN A FRIEND",
    options: <JoinRoom />,
  },
  {
    mode: "local",
    label: "local",
    icon: group,
    heading: "LOCAL OPTIONS",
    options: (
      <>
        <TurnTimeSelect mode="local" />
        <AutoFlipSwitch />
        <AlternateOption mode="local" />
        <WordPenaltyOption mode="local" />
      </>
    ),
    special: (
      <>
        <BombOption mode="local" />
        <WildcardOption mode="local" />
      </>
    ),
  },
  {
    mode: "bot",
    label: "vs bot",
    icon: robot,
    heading: "VS BOT OPTIONS",
    options: (
      <>
        <DifficultySelect />
        <TurnTimeSelect mode="bot" />
        <AlternateOption mode="bot" />
        <WordPenaltyOption mode="bot" />
      </>
    ),
    special: (
      <>
        <BombOption mode="bot" />
        <WildcardOption mode="bot" />
      </>
    ),
  },
];

export default function MenuPanel() {
  const [mode, setMode] = useMode();
  const [helpSeen] = useHelpSeen();
  const [prompting, setPrompting] = useState(false);
  const [tab, setTab] = useState("options");
  const play = useSounds();
  const mounted = useMounted();

  const selectedIndex = MODE_BUTTONS.findIndex(
    (button) => button.mode === mode,
  );

  return (
    <div
      className={`flex min-h-0 w-full flex-col gap-4 max-sm:flex-1 sm:grid sm:grid-cols-[12rem_minmax(0,1fr)] sm:grid-rows-[minmax(0,1fr)_auto] sm:gap-x-6 ${mounted ? "" : "invisible"}`}
    >
      <div
        role="group"
        aria-label="Game mode"
        className="grid shrink-0 grid-cols-3 gap-2 max-sm:mt-auto sm:col-start-1 sm:row-span-2 sm:row-start-1 sm:grid-cols-1 sm:content-start"
      >
        {MODE_BUTTONS.map(({ mode: buttonMode, label, icon }, index) => {
          const selected = buttonMode === mode;
          return (
            <button
              key={buttonMode}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                if (!selected) play("select", index);
                setMode(buttonMode);
              }}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-3 text-sm font-bold transition-colors motion-reduce:transition-none max-sm:min-h-[56px] sm:h-16 sm:justify-start sm:gap-3 sm:px-4 ${
                selected
                  ? "border-accent bg-[color-mix(in_oklab,var(--accent)_10%,var(--card))]"
                  : "border-foreground/10 bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground"
              }`}
            >
              <Icon src={icon} className="size-6" />
              {label}
            </button>
          );
        })}
      </div>

      <div className="relative flex min-h-0 flex-col rounded-xl border border-foreground/10 bg-card max-sm:max-h-[60svh] sm:col-start-2 sm:row-start-1">
        <span
          aria-hidden="true"
          className="absolute -top-2 left-[calc((var(--i)*2+1)*100%/6)] size-3 -translate-x-1/2 rotate-45 border-t border-l border-foreground/10 bg-card transition-[left,top] duration-200 motion-reduce:transition-none sm:top-[calc(var(--i)*4.5rem+2rem)] sm:-left-1.5 sm:translate-x-0 sm:-translate-y-1/2 sm:-rotate-45"
          style={{ "--i": selectedIndex } as CSSProperties}
        />
        <div className="scrollbar-soft grid min-h-0 overflow-y-auto px-4">
          {MODE_BUTTONS.map(
            ({ mode: buttonMode, heading, options, special }) => (
              <section
                key={buttonMode}
                aria-label={heading}
                inert={buttonMode !== mode}
                className={`col-start-1 row-start-1 flex flex-col transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
                  buttonMode === mode ? "opacity-100" : "invisible opacity-0"
                }`}
              >
                <SettingsTabs
                  active={tab}
                  onChange={setTab}
                  tabs={[
                    {
                      id: "options",
                      label: "OPTIONS",
                      heading,
                      children: options,
                    },
                    ...(special
                      ? [
                          {
                            id: "special",
                            label: "SPECIAL TILES",
                            heading: "SPECIAL TILES",
                            children: special,
                          },
                        ]
                      : []),
                  ]}
                />
              </section>
            ),
          )}
        </div>
      </div>

      {mode === "online" ? (
        <CreateRoomButton />
      ) : (
        <div className="flex shrink-0 flex-col gap-2 max-sm:mt-auto sm:col-start-2 sm:row-start-2">
          <Link
            href={`/play/${mode}`}
            onClick={(event) => {
              play("confirm");
              if (helpSeen) return;
              event.preventDefault();
              setPrompting(true);
            }}
            className={buttonClass({ size: "lg", className: "w-full" })}
          >
            START
          </Link>
          <div aria-hidden="true" className="h-5" />
        </div>
      )}

      {prompting && (
        <FirstTimePrompt
          startHref={`/play/${mode}`}
          onClose={() => setPrompting(false)}
        />
      )}
    </div>
  );
}
