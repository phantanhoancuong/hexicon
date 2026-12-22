import { TabIndicator } from "@/components/ui";

import { useSounds } from "@/client/sound/useSounds";
import { useTabIndicator } from "@/client/ui/useTabIndicator";

type PagerTabsProps = {
  labels: readonly string[];
  page: number;
  marked?: readonly number[];
  onSelect: (index: number) => void;
};

export default function PagerTabs({
  labels,
  page,
  marked = [],
  onSelect,
}: PagerTabsProps) {
  const play = useSounds();
  const { listRef, position } = useTabIndicator(page);

  return (
    <div
      ref={listRef}
      role="tablist"
      className="relative mx-auto grid w-fit shrink-0 auto-cols-fr grid-flow-col gap-5"
    >
      {labels.map((label, index) => {
        const selected = index === page;
        return (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => {
              if (!selected) play("select", index);
              onSelect(index);
            }}
            className={`hit-area flex h-8 cursor-pointer items-center justify-center border-b-2 text-xs font-semibold tracking-widest transition-colors motion-reduce:transition-none ${
              selected
                ? `${position ? "border-transparent" : "border-accent"} text-foreground`
                : "border-transparent text-foreground/80"
            }`}
          >
            <span className="relative">
              {label.toUpperCase()}
              <span
                aria-hidden
                className={`absolute -top-1 -right-3 size-2 rounded-full bg-accent transition-opacity duration-200 motion-reduce:transition-none ${marked.includes(index) ? "opacity-100" : "opacity-0"}`}
              />
            </span>
          </button>
        );
      })}
      <TabIndicator position={position} />
    </div>
  );
}
