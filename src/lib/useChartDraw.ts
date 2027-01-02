import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const DRAW_MS = 400;

/** Series props for a chart that draws in once, then moves from its old values
    to the new ones each time `subject` (the city, the lead) changes. Recharts
    would also replay its animation on every resize, so it is off in between: a
    phone rotation never redraws the chart. */
export function useChartDraw(subject = "") {
  const reduce = useReducedMotion();
  const [drawn, setDrawn] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setDrawn(subject), DRAW_MS + 100);
    return () => window.clearTimeout(timer);
  }, [subject]);
  return {
    isAnimationActive: !reduce && drawn !== subject,
    animationDuration: DRAW_MS,
    animationEasing: "cubic-bezier(0.165, 0.84, 0.44, 1)",
  } as const;
}
