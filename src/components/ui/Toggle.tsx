"use client";

import { type StaticImageData } from "next/image";

import Badge from "@/components/ui/Badge";
import Icon from "@/components/ui/Icon";

import { useSounds } from "@/client/sound/useSounds";

type ToggleProps = {
  label: string;
  icon?: StaticImageData;
  badge?: string;
  description?: string;
  plain?: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

export default function Toggle({
  label,
  icon,
  badge,
  description,
  plain = false,
  checked,
  onChange,
  disabled,
}: ToggleProps) {
  const play = useSounds();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => {
        play(checked ? "switchOff" : "switchOn");
        onChange(!checked);
      }}
      className={`flex touch-target w-full cursor-pointer items-center justify-between gap-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${
        plain
          ? "min-h-20 py-3"
          : "rounded-md bg-foreground/10 p-3 not-disabled:hover:bg-foreground/15"
      }`}
    >
      <span className="flex flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-wide">{label}</span>
          {icon && <Icon src={icon} className="size-4" />}
          {badge && <Badge>{badge}</Badge>}
        </span>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </span>

      <span
        aria-hidden="true"
        className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none ${
          checked ? "bg-accent" : "bg-foreground/30"
        }`}
      >
        <span
          className={`size-5 rounded-full bg-background transition-transform motion-reduce:transition-none ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
