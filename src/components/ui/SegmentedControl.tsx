"use client";

import { useId } from "react";

import Badge from "@/components/ui/Badge";

import { useSounds } from "@/client/sound/useSounds";

type SegmentedControlProps<T extends string | number> = {
  label: string;
  badge?: string;
  description?: string;
  inline?: boolean;
  plain?: boolean;
  disabled?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export default function SegmentedControl<T extends string | number>({
  label,
  badge,
  description,
  inline = false,
  plain = false,
  disabled,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const headingId = useId();
  const play = useSounds();

  return (
    <div
      className={`w-full ${
        inline
          ? "flex min-h-14 items-center justify-between gap-4 rounded-md border border-border bg-surface px-4"
          : plain
            ? "flex flex-col gap-3 py-4"
            : "flex flex-col gap-1.5"
      }`}
    >
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span
            id={headingId}
            className={
              inline
                ? "font-semibold"
                : plain
                  ? "text-sm font-semibold tracking-wide"
                  : "text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            }
          >
            {label}
          </span>

          {badge && <Badge>{badge}</Badge>}
        </div>

        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>

      <div
        role="group"
        aria-labelledby={headingId}
        className={`flex gap-1 rounded-md bg-foreground/10 p-1 ${
          inline ? "" : "w-full"
        }`}
      >
        {options.map((option, index) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => {
                if (!isSelected) play("select", index);
                onChange(option.value);
              }}
              className={`h-8 touch-target-sm ${inline ? "px-3" : "flex-1 px-2 whitespace-nowrap"} cursor-pointer rounded text-xs font-semibold tracking-wide uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${
                isSelected
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground enabled:hover:bg-foreground/10 enabled:hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
