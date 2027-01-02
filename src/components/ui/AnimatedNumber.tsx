import NumberFlow, { type Format } from "@number-flow/react";

interface AnimatedNumberProps {
  value: number;
  /** NumberFlow format options — e.g. { style: "percent", maximumFractionDigits: 1 } */
  format?: Format;
  prefix?: string;
  suffix?: string;
  className?: string;
  /** Settle fast enough to keep up with a pointer. */
  quick?: boolean;
}

const QUICK = { duration: 240, easing: "cubic-bezier(0.165, 0.84, 0.44, 1)" };

/** Tabular, animated counting number. NumberFlow honors prefers-reduced-motion. */
export function AnimatedNumber({ value, format, prefix, suffix, className, quick }: AnimatedNumberProps) {
  return (
    <NumberFlow
      value={value}
      format={format}
      prefix={prefix}
      suffix={suffix}
      className={className}
      transformTiming={quick ? QUICK : undefined}
      opacityTiming={quick ? QUICK : undefined}
      style={{ fontVariantNumeric: "tabular-nums" }}
    />
  );
}
