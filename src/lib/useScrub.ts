import { useState, type KeyboardEvent, type PointerEvent } from "react";

/** How items sit across a plot: "points" reach both edges (a line chart),
    "bands" share the width equally (bars). */
type Layout = "points" | "bands";

/** The item under a pointer at `x`, a 0-1 position across the plot. */
export function slotAt(x: number, count: number, layout: Layout): number {
  const slot = layout === "points" ? Math.round(x * (count - 1)) : Math.floor(x * count);
  return Math.max(0, Math.min(count - 1, slot));
}

const STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
  PageDown: -7,
  PageUp: 7,
  Home: -Infinity,
  End: Infinity,
};

/** Reads a chart by mouse, touch or keyboard. Spread `props` on an element laid
    exactly over the plot; it becomes a slider whose value is the item. `active`
    is true while someone is pointing at it or using its keys. */
export function useScrub({
  count,
  index,
  onChange,
  layout,
}: {
  count: number;
  index: number;
  onChange: (index: number) => void;
  layout: Layout;
}) {
  const [active, setActive] = useState(false);
  const point = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const next = slotAt((event.clientX - box.left) / box.width, count, layout);
    setActive(true);
    if (next !== index) onChange(next);
  };
  const rest = () => setActive(false);
  return {
    active,
    props: {
      role: "slider",
      tabIndex: 0,
      "aria-valuemin": 1,
      "aria-valuemax": count,
      "aria-valuenow": index + 1,
      onPointerDown: point,
      onPointerMove: point,
      onPointerLeave: rest,
      onPointerCancel: rest,
      onBlur: rest,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const step = STEPS[event.key];
        if (step === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        setActive(true);
        onChange(Math.max(0, Math.min(count - 1, index + step)));
      },
    } as const,
  };
}
