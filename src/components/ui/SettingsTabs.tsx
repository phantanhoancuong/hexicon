"use client";

import { useId, type ReactNode } from "react";

import { useSounds } from "@/hooks/useSounds";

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

  return (
    <div className="flex flex-col">
      {!single && (
        <div role="tablist" className="flex gap-5 sm:hidden">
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
                className={`flex touch-target cursor-pointer items-center border-b-2 text-xs font-semibold tracking-widest transition-colors motion-reduce:transition-none ${
                  selected
                    ? "border-accent text-foreground"
                    : "border-transparent text-muted-foreground"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-col max-sm:grid">
        {tabs.map((tab, index) => (
          <section
            key={tab.id}
            id={`${baseId}-${tab.id}`}
            role={single ? undefined : "tabpanel"}
            aria-labelledby={single ? undefined : `${baseId}-${tab.id}-tab`}
            aria-label={single ? tab.heading : undefined}
            className={`flex flex-col max-sm:col-start-1 max-sm:row-start-1 ${
              index > 0 ? "sm:border-t sm:border-foreground/10" : ""
            } ${tab.id === current ? "" : "max-sm:invisible"}`}
          >
            <h2 className={`${HEADING_CLASS} ${single ? "" : "max-sm:hidden"}`}>
              {tab.heading}
            </h2>
            <div className={ROWS_CLASS}>{tab.children}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
