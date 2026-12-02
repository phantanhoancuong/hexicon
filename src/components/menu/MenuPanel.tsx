"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import AlternateOption from "@/components/menu/AlternateOption";
import AutoFlipSwitch from "@/components/menu/AutoFlipSwitch";
import CreateRoomButton from "@/components/menu/CreateRoomButton";
import DifficultySelect from "@/components/menu/DifficultySelect";
import FirstTimePrompt from "@/components/menu/FirstTimePrompt";
import JoinRoom from "@/components/menu/JoinRoom";
import TurnTimeSelect from "@/components/menu/TurnTimeSelect";

import { buttonClass, Icon } from "@/components/ui";
import { globe, group, robot } from "@/icons";

import type { Mode } from "@/game/mode";

import { useMounted } from "@/hooks/useMounted";

import { useMode } from "@/lib/settings";
import { useHelpSeen } from "@/lib/tutorialProgress";

const MODE_BUTTONS: {
  mode: Mode;
  label: string;
  icon: typeof group;
  heading: string;
  options: ReactNode;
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
      </>
    ),
  },
];

export default function MenuPanel() {
  const [mode, setMode] = useMode();
  const [helpSeen] = useHelpSeen();
  const [prompting, setPrompting] = useState(false);
  const mounted = useMounted();

  const selectedIndex = MODE_BUTTONS.findIndex(
    (button) => button.mode === mode,
  );

  return (
    <div className={`flex w-full flex-col gap-4 ${mounted ? "" : "invisible"}`}>
      <div
        role="group"
        aria-label="Game mode"
        className="grid grid-cols-3 gap-2"
      >
        {MODE_BUTTONS.map(({ mode: buttonMode, label, icon }) => {
          const selected = buttonMode === mode;
          return (
            <button
              key={buttonMode}
              type="button"
              aria-pressed={selected}
              onClick={() => setMode(buttonMode)}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-sm font-bold transition-colors motion-reduce:transition-none ${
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

      <div className="relative rounded-xl border border-foreground/10 bg-card px-4">
        <span
          aria-hidden="true"
          className="absolute -top-2 size-3 -translate-x-1/2 rotate-45 border-t border-l border-foreground/10 bg-card transition-[left] duration-200 motion-reduce:transition-none"
          style={{ left: `${((selectedIndex * 2 + 1) / 6) * 100}%` }}
        />
        <div className="grid">
          {MODE_BUTTONS.map(({ mode: buttonMode, heading, options }) => (
            <section
              key={buttonMode}
              aria-label={heading}
              inert={buttonMode !== mode}
              className={`col-start-1 row-start-1 flex flex-col transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
                buttonMode === mode ? "opacity-100" : "invisible opacity-0"
              }`}
            >
              <h2 className="pt-3.5 pb-2.5 text-xs font-semibold tracking-widest text-muted-foreground">
                {heading}
              </h2>
              <div className="grid auto-rows-fr divide-y divide-foreground/10 border-t border-foreground/10">
                {options}
              </div>
            </section>
          ))}
        </div>
      </div>

      {mode === "online" ? (
        <CreateRoomButton />
      ) : (
        <div className="flex flex-col gap-2">
          <Link
            href={`/play/${mode}`}
            onClick={(event) => {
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
