"use client";

import { useId, type ReactNode } from "react";

import TabIndicator from "@/components/ui/TabIndicator";

import { useSounds } from "@/client/sound/useSounds";
import { useTabIndicator } from "@/client/ui/useTabIndicator";

const HEADING_CLASS =
  "pt-3.5 pb-2.5 text-xs font-semibold tracking-widest text-muted-foreground";

const ROWS_CLASS =
  "grid divide-y divide-foreground/10 border-t border-foreground/10";

export type SettingsTab = {
  id: string;
  label: string;
  heading: string;
  children: ReactNode;
};

type SettingsTabsProps = {
  tabs: SettingsTab[];
  active: string;
  onChange: (id: string) => void;
};

export default function SettingsTabs({
  tabs,
  active,
  onChange,
}: SettingsTabsProps) {
  const baseId = useId();
  const play = useSounds();
  const single = tabs.length === 1;
  const current = tabs.some((tab) => tab.id === active) ? active : tabs[0].id;
  const { listRef, position } = useTabIndicator(
    tabs.findIndex((tab) => tab.id === current),
  );

  return (
    <div className="flex flex-col">
      {!single && (
        <div
          ref={listRef}
          role="tablist"
          className="relative grid w-fit auto-cols-fr grid-flow-col gap-5 lg:hidden"
        >
          {tabs.map((tab, index) => {
            const selected = tab.id === current;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${baseId}-${tab.id}-tab`}
                aria-selected={selected}
                aria-controls={`${baseId}-${tab.id}`}
                onClick={() => {
                  if (!selected) play("select", index);
                  onChange(tab.id);
                }}
                className={`flex touch-target cursor-pointer items-center justify-center border-b-2 text-xs font-semibold tracking-widest transition-colors motion-reduce:transition-none sm:min-h-11 ${
                  selected
                    ? `${position ? "border-transparent" : "border-accent"} text-foreground`
                    : "border-transparent text-muted-foreground"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <TabIndicator position={position} />
        </div>
      )}

      <div className={`grid ${single ? "" : "lg:grid-cols-2 lg:gap-x-8"}`}>
        {tabs.map((tab) => (
          <section
            key={tab.id}
            id={`${baseId}-${tab.id}`}
            role={single ? undefined : "tabpanel"}
            aria-labelledby={single ? undefined : `${baseId}-${tab.id}-tab`}
            aria-label={single ? tab.heading : undefined}
            className={`flex flex-col max-lg:col-start-1 max-lg:row-start-1 ${
              tab.id === current ? "" : "max-lg:invisible"
            }`}
          >
            <h2 className={`${HEADING_CLASS} ${single ? "" : "max-lg:hidden"}`}>
              {tab.heading}
            </h2>
            <div className={ROWS_CLASS}>{tab.children}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
