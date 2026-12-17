import { useSounds } from "@/hooks/useSounds";

type PagerTabsProps = {
  labels: readonly string[];
  page: number;
  onSelect: (index: number) => void;
};

export default function PagerTabs({ labels, page, onSelect }: PagerTabsProps) {
  const play = useSounds();

  return (
    <div role="tablist" className="flex shrink-0 justify-center gap-5">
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
            className={`hit-area flex h-8 cursor-pointer items-center border-b-2 text-xs font-semibold tracking-widest transition-colors motion-reduce:transition-none ${
              selected
                ? "border-accent text-foreground"
                : "border-transparent text-muted-foreground"
            }`}
          >
            {label.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
