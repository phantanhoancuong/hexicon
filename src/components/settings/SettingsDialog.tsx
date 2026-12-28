"use client";

import { useRef, useState } from "react";

import { canVibrate, vibrate } from "@/client/haptics/vibrate";
import {
  useColorBlind,
  useHaptics,
  useMusic,
  useReduceMotion,
  useTerritoryOutline,
  useTextSize,
  useVolume,
} from "@/client/settings/preferences";
import { playSound } from "@/client/sound/playSound";
import { useThemeTransition } from "@/client/ui/useThemeTransition";
import ColorPreview from "@/components/settings/ColorPreview";
import TerritoryPreview from "@/components/settings/TerritoryPreview";
import {
  Dialog,
  Icon,
  SegmentedControl,
  SettingsTabs,
  Slider,
  Toggle,
} from "@/components/ui";
import { close, volumeHigh, volumeLow, volumeMuted } from "@/icons";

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

type SettingsDialogProps = {
  onClose: () => void;
};

export default function SettingsDialog({ onClose }: SettingsDialogProps) {
  const [volume, setVolume] = useVolume();
  const [music, setMusic] = useMusic();
  const [haptics, setHaptics] = useHaptics();
  const { theme, setTheme } = useThemeTransition();
  const [colorBlind, setColorBlind] = useColorBlind();
  const [territoryOutline, setTerritoryOutline] = useTerritoryOutline();
  const [textSize, setTextSize] = useTextSize();
  const [reduceMotion, setReduceMotion] = useReduceMotion();
  const [tab, setTab] = useState("general");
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

  const handleHapticsChange = (next: boolean): void => {
    setHaptics(next);
    if (next) vibrate("switchOn");
  };

  const muted = volume === 0;
  const currentTheme =
    THEMES.find(({ value }) => value === theme)?.value ?? "system";

  return (
    <Dialog
      labelledBy="settings-title"
      onClose={onClose}
      twoColumns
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
          <SettingsTabs
            active={tab}
            onChange={setTab}
            tabs={[
              {
                id: "general",
                label: "GENERAL",
                heading: "GENERAL",
                children: (
                  <>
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
                    <Toggle
                      plain
                      label="Background music"
                      checked={music}
                      onChange={setMusic}
                    />
                    {canVibrate() && (
                      <Toggle
                        plain
                        label="Haptics"
                        checked={haptics}
                        onChange={handleHapticsChange}
                      />
                    )}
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
                    <SegmentedControl
                      plain
                      label="Reduce motion"
                      description="Turns off animations such as shaking, flipping, and fading."
                      options={REDUCE_MOTION_OPTIONS}
                      value={reduceMotion}
                      onChange={setReduceMotion}
                    />
                  </>
                ),
              },
              {
                id: "board",
                label: "BOARD",
                heading: "BOARD",
                children: (
                  <>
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
                        description="Draws a line around each player's territory."
                        checked={territoryOutline}
                        onChange={setTerritoryOutline}
                      />
                      <TerritoryPreview outlined={territoryOutline} />
                    </div>
                  </>
                ),
              },
            ]}
          />
        </>
      )}
    </Dialog>
  );
}
