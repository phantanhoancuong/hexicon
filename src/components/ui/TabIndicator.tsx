import type { TabIndicatorPosition } from "@/client/ui/useTabIndicator";

type TabIndicatorProps = {
  position: TabIndicatorPosition | null;
};

export default function TabIndicator({ position }: TabIndicatorProps) {
  if (!position) return null;

  return (
    <span
      aria-hidden
      style={{
        width: position.width,
        transform: `translateX(${position.x}px)`,
      }}
      className={`pointer-events-none absolute bottom-0 left-0 h-0.5 bg-accent ${
        position.animated
          ? "transition-[transform,width] duration-200 ease-out motion-reduce:transition-none"
          : ""
      }`}
    />
  );
}
