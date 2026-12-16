"use client";

import { type ReactNode, useRef } from "react";

import ColorPreview from "@/components/settings/ColorPreview";
import TerritoryPreview from "@/components/settings/TerritoryPreview";
import {
  Dialog,
  Icon,
  SegmentedControl,
  Slider,
  Toggle,
} from "@/components/ui";
import { useThemeTransition } from "@/hooks/useThemeTransition";
import { close, volumeHigh, volumeLow, volumeMuted } from "@/icons";
import {
  useColorBlind,
  useReduceMotion,
  useTerritoryOutline,
  useTextSize,
  useVolume,
} from "@/lib/settings";
import { playSound } from "@/lib/sounds";

/** The volume levels the slider stops on. */
const VOLUME_STEP = 25;

const FALLBACK_VOLUME = 50;

const TEXT_SIZE_OPTIONS = [
  { value: "normal", label: "Normal" },
  { value: "large", label: "Large" },
  { value: "larger", label: "Larger" },
] as const;

const REDUCE_MOTION_OPTIONS = [
  { value: "system", label: "System" },
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
] as const;

const THEMES = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

/** A titled group of settings, with a divider between them. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="pt-3.5 pb-2.5 text-xs font-semibold tracking-widest text-muted-foreground">
        {title}
      </h3>
      <div className="divide-y divide-foreground/10 border-t border-foreground/10">
        {children}
      </div>
    </section>
  );
}

type SettingsDialogProps = {
  onClose: () => void;
};

export default function SettingsDialog({ onClose }: SettingsDialogProps) {
  const [volume, setVolume] = useVolume();
  const { theme, setTheme } = useThemeTransition();
  const [colorBlind, setColorBlind] = useColorBlind();
  const [territoryOutline, setTerritoryOutline] = useTerritoryOutline();
  const [textSize, setTextSize] = useTextSize();
  const [reduceMotion, setReduceMotion] = useReduceMotion();
  const lastVolume = useRef(volume > 0 ? volume : FALLBACK_VOLUME);

  const handleVolumeChange = (next: number): void => {
    if (next > 0) lastVolume.current = next;
    setVolume(next);
  };

  const handleMuteToggle = (): void => {
    if (volume > 0) {
      lastVolume.current = volume;
      setVolume(0);
    } else {
      setVolume(lastVolume.current);
      playSound("select", 0, lastVolume.current / 100);
    }
  };

  const muted = volume === 0;
  const currentTheme =
    THEMES.find(({ value }) => value === theme)?.value ?? "system";

  return (
    <Dialog
      labelledBy="settings-title"
      onClose={onClose}
      wide
      className="gap-4"
    >
      {(closeDialog) => (
        <>
          <div className="flex items-center justify-between">
            <h2 id="settings-title" className="text-lg font-semibold">
              Settings
            </h2>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close settings"
              className="-mr-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <Icon src={close} className="size-6" />
            </button>
          </div>
          <div className="flex flex-col gap-3">
            <Section title="SOUND">
              <Slider
                plain
                label="Volume"
                value={volume}
                min={0}
                max={100}
                step={VOLUME_STEP}
                format={(value) => (value === 0 ? "OFF" : `${value}%`)}
                leading={
                  <button
                    type="button"
                    onClick={handleMuteToggle}
                    aria-pressed={muted}
                    aria-label="Mute"
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-foreground hover:bg-foreground/10"
                  >
                    <Icon
                      src={
                        muted
                          ? volumeMuted
                          : volume <= 50
                            ? volumeLow
                            : volumeHigh
                      }
                      className="size-6"
                    />
                  </button>
                }
                onChange={handleVolumeChange}
                onCommit={(value) => playSound("select", 0, value / 100)}
              />
            </Section>
            <Section title="APPEARANCE">
              <SegmentedControl
                plain
                label="Theme"
                options={THEMES}
                value={currentTheme}
                onChange={setTheme}
              />
              <SegmentedControl
                plain
                label="Text size"
                options={TEXT_SIZE_OPTIONS}
                value={textSize}
                onChange={setTextSize}
              />
              <div>
                <Toggle
                  plain
                  label="Color-blind mode"
                  description="Changes the tile colors to be easier to tell apart for color blind people."
                  checked={colorBlind}
                  onChange={setColorBlind}
                />
                <ColorPreview />
              </div>
              <div>
                <Toggle
                  plain
                  label="Territory outline"
                  description="Draws an outline around each player's territory."
                  checked={territoryOutline}
                  onChange={setTerritoryOutline}
                />
                <TerritoryPreview outlined={territoryOutline} />
              </div>
              <SegmentedControl
                plain
                label="Reduce motion"
                description="Turns off animations such as shaking, flipping, and fading."
                options={REDUCE_MOTION_OPTIONS}
                value={reduceMotion}
                onChange={setReduceMotion}
              />
            </Section>
          </div>
        </>
      )}
    </Dialog>
  );
}
