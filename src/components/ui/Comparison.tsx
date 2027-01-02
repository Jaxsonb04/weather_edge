import { Chip } from "@heroui/react/chip";
import { Label } from "@heroui/react/label";
import { Meter } from "@heroui/react/meter";
import "../../styles/pro-story.css";

export interface Measurement {
  label: string;
  value: string;
  amount: number;
  /** Mine is the accent; anything I am measured against is the market's teal. */
  mine?: boolean;
  /** What the difference comes to, in words. */
  note?: string;
}

/** Two measurements on one shared scale. Every figure is always on screen;
    pointing at a row only brings it forward and fills in the gap. */
export function Comparison({ rows }: { rows: [Measurement, Measurement] }) {
  const most = Math.max(...rows.map((row) => row.amount));
  return (
    <div className="compare flex flex-col">
      {rows.map((row) => (
        <Meter
          key={row.label}
          value={row.amount}
          maxValue={most}
          valueLabel={row.value}
          className={`compare-row items-end gap-y-2 py-3 ${row.mine ? "" : "[--meter-fill:var(--series-market)]"}`}
        >
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 pb-0.5">
            <Label className="text-sm font-normal text-muted">{row.label}</Label>
            {row.note && (
              <Chip size="sm" variant="soft">
                <Chip.Label>{row.note}</Chip.Label>
              </Chip>
            )}
          </span>
          <Meter.Output className="font-display text-2xl font-semibold leading-none tracking-tight text-foreground" />
          <Meter.Track className="rounded-full">
            <span
              aria-hidden="true"
              className="compare-gap absolute inset-y-0 right-0 bg-foreground/20"
              style={{ left: `${(row.amount / most) * 100}%` }}
            />
            <Meter.Fill className="rounded-full" />
          </Meter.Track>
        </Meter>
      ))}
    </div>
  );
}
