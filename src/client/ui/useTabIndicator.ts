import { useLayoutEffect, useRef, useState } from "react";

export type TabIndicatorPosition = {
  x: number;
  width: number;
  animated: boolean;
};

export const useTabIndicator = (selected: number) => {
  const listRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<TabIndicatorPosition | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const tabs = list.querySelectorAll<HTMLElement>('[role="tab"]');

    const measure = () => {
      const tab = tabs[selected];
      if (!tab || tab.offsetWidth === 0) {
        setPosition(null);
        return;
      }
      const x = tab.offsetLeft;
      const width = tab.offsetWidth;
      setPosition((previous) =>
        previous && previous.x === x && previous.width === width
          ? previous
          : { x, width, animated: previous !== null },
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    tabs.forEach((tab) => observer.observe(tab));
    return () => observer.disconnect();
  }, [selected]);

  return { listRef, position };
};
