type SplitBarProps = {
  values: readonly [number, number];
  texts?: readonly [string, string];
};

const VALUE_CLASS = "w-8 text-sm font-semibold tracking-wide";

export default function SplitBar({
  values,
  texts = [String(values[0]), String(values[1])],
}: SplitBarProps) {
  return (
    <div className="flex items-center gap-3">
      <span className={VALUE_CLASS}>{texts[0]}</span>
      <div
        aria-hidden
        className="flex h-2 min-w-0 flex-1 gap-0.5 overflow-hidden rounded-full bg-foreground/10"
      >
        {values[0] > 0 && (
          <div className="bg-player-1" style={{ flexGrow: values[0] }} />
        )}
        {values[1] > 0 && (
          <div className="bg-player-2" style={{ flexGrow: values[1] }} />
        )}
      </div>
      <span className={`${VALUE_CLASS} text-right`}>{texts[1]}</span>
    </div>
  );
}
