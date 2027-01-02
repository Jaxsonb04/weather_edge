import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Widget } from "@heroui-pro/react/widget";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { round1, shortDateUTC } from "../../lib/data";
import { biasWording, LEAD_WORD, type Lead, type TrackRecord } from "../../lib/trackRecord";
import { useTemperature } from "../../lib/units";
import { monotonePath, resample } from "../../lib/linePath";
import { useScrub } from "../../lib/useScrub";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import { CitySelect } from "./CitySelect";
import "../../styles/pro-track-record.css";

interface Row {
  d: string;
  forecastF: number;
  settledF: number;
  forecast: number;
  settled: number;
}

/** The plot's place inside the chart box, shared by the drawing and the crosshair. */
const PLOT = { left: 40, right: 10, top: 8, bottom: 28 };

/** One city's season: the forecast as a line, the settled high as dots. Pointing
    at a day, dragging across it or using the arrow keys reads that day out. */
export function CityTrackChart({
  data,
  lead,
  selected,
  onSelect,
}: {
  data: TrackRecord;
  lead: Lead;
  selected: string;
  onSelect: (slug: string) => void;
}) {
  const temperature = useTemperature();
  const options = useMemo(
    () =>
      [...data.cities]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => ({ slug: c.slug, name: c.name, series_ticker: c.station_id })),
    [data.cities],
  );
  const city = data.cities.find((c) => c.slug === selected) ?? data.cities.find((c) => c.slug === "sfo") ?? data.cities[0];
  const key = lead === "1" ? "p1" : "p2";
  const rows = useMemo<Row[]>(
    () =>
      data.days
        .filter((day) => day.c === city?.slug && typeof day[key] === "number")
        .map((day) => {
          const forecastF = day[key] as number;
          return {
            d: day.d,
            forecastF,
            settledF: day.a,
            forecast: round1(temperature.abs(forecastF)),
            settled: round1(temperature.abs(day.a)),
          };
        }),
    [city?.slug, data.days, key, temperature],
  );

  // Whole-number ticks on a 5° (or 10°) grid; recharts' own picks were uneven.
  const ticks = useMemo(() => {
    const values = rows.flatMap((r) => [r.forecast, r.settled]);
    if (!values.length) return [0, 5];
    const step = Math.max(...values) - Math.min(...values) > 30 ? 10 : 5;
    const lo = Math.floor((Math.min(...values) - 1) / step) * step;
    const hi = Math.ceil((Math.max(...values) + 1) / step) * step;
    return Array.from({ length: (hi - lo) / step + 1 }, (_, i) => lo + i * step);
  }, [rows]);
  const misses = rows.map((r) => r.forecastF - r.settledF);
  const mae = misses.length ? misses.reduce((sum, m) => sum + Math.abs(m), 0) / misses.length : null;
  const worstIdx = misses.reduce((best, m, i) => (Math.abs(m) > Math.abs(misses[best]) ? i : best), 0);
  const label = rows.length
    ? `${city?.name}: ${rows.length} ${LEAD_WORD[lead]} forecasts plotted as a line against the settled high as dots, ` +
      `${shortDateUTC(rows[0].d)} to ${shortDateUTC(rows.at(-1)!.d)}. Average miss ${temperature.diff(mae, 1, true)}; ` +
      `the largest was ${temperature.diff(Math.abs(misses[worstIdx]), 1, true)} too ${misses[worstIdx] < 0 ? "cold" : "warm"} on ${shortDateUTC(rows[worstIdx].d)}.`
    : `${city?.name}: no scored ${LEAD_WORD[lead]} forecasts.`;

  // The chosen day survives a city change, so two cities can be compared on it.
  const [date, setDate] = useState<string | null>(null);
  const found = rows.findIndex((r) => r.d === date);
  const index = found < 0 ? rows.length - 1 : found;
  const row = rows[index];
  const { active, props: scrub } = useScrub({
    count: rows.length,
    index,
    onChange: (next) => setDate(rows[next].d),
    layout: "points",
  });
  const subject = `${city?.slug}-${lead}-${temperature.unit}`;
  const top = ticks[ticks.length - 1];
  const down = (value: number) => (top - value) / (top - ticks[0]);

  return (
    <Widget className="min-w-0">
      <Widget.Header className="flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Widget.Title>{city?.name ?? "City"}, day by day</Widget.Title>
          <Widget.Description>
            {rows.length ? `${rows.length} ${LEAD_WORD[lead]} forecasts · average miss ${temperature.diff(mae, 1, true)}` : "No scored days"}
          </Widget.Description>
        </div>
        <CitySelect cities={options} selected={city?.slug ?? selected} onSelect={onSelect} />
      </Widget.Header>
      <Widget.Content className="flex flex-col gap-4">
        {row && <Readout row={row} />}
        <div className="relative">
          <div role="img" aria-label={label}>
            <SeasonChart rows={rows} ticks={ticks} subject={subject} />
          </div>
          {row && (
            <div
              {...scrub}
              aria-label={`${city?.name}, day`}
              aria-valuetext={
                `${shortDateUTC(row.d)}: forecast ${temperature.temp(row.forecastF, 1, true)}, ` +
                `official high ${temperature.temp(row.settledF, 1, true)}, ` +
                `missed by ${biasWording(row.forecastF - row.settledF, (df) => temperature.diff(df, 1, true))}`
              }
              className="absolute cursor-crosshair touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--focus)]"
              style={PLOT}
            >
              <Crosshair
                x={rows.length > 1 ? index / (rows.length - 1) : 0}
                forecast={down(row.forecast)}
                settled={down(row.settled)}
                active={active}
                subject={subject}
              />
            </div>
          )}
        </div>
      </Widget.Content>
    </Widget>
  );
}

/** The chart itself, drawn as plain SVG: it is on the landing page, and Recharts
    would add about 90 KiB to the first download. The plot stretches with the
    page; strokes keep their width. Scrubbing never re-renders it. */
const SeasonChart = memo(function SeasonChart({
  rows,
  ticks,
  subject,
}: {
  rows: Row[];
  ticks: number[];
  subject: string;
}) {
  const reduce = useReducedMotion();
  const line = useRef<SVGPathElement>(null);
  /** The heights on screen now, part-way through a morph or not. */
  const shown = useRef<number[] | null>(null);
  const top = ticks[ticks.length - 1];
  const span = top - ticks[0];
  const heights = useMemo(() => rows.map((r) => ((top - r.forecast) / span) * 1000), [rows, top, span]);
  const at = (i: number) => (rows.length > 1 ? i / (rows.length - 1) : 0);

  // A new city's line grows out of the old one, whatever their lengths.
  useLayoutEffect(() => {
    const draw = (values: number[]) => {
      shown.current = values;
      line.current?.setAttribute("d", monotonePath(values));
    };
    if (reduce || !shown.current?.length || !heights.length) {
      draw(heights);
      return;
    }
    const from = resample(shown.current, heights.length);
    draw(from);
    const morph = animate(0, 1, {
      duration: 0.4,
      ease: [0.165, 0.84, 0.44, 1],
      onUpdate: (p) => draw(heights.map((to, i) => from[i] + (to - from[i]) * p)),
    });
    return () => morph.stop();
  }, [heights, reduce]);

  // Day labels count back from the last day; every other one needs a wide card.
  const every = Math.max(1, Math.ceil(rows.length / 12));
  const labels = rows.map((_, i) => rows.length - 1 - i).filter((i) => (rows.length - 1 - i) % every === 0);

  return (
    <div className="@container relative h-[300px] text-[0.6875rem] leading-none text-muted">
      <div className="absolute" style={PLOT}>
        {ticks.map((tick) => (
          <div key={tick} className="absolute inset-x-0 border-t border-separator" style={{ top: percent((top - tick) / span) }}>
            <span className="tnum absolute right-full -translate-y-1/2 pr-2">{tick}°</span>
          </div>
        ))}
        {labels.map((i, n) => (
          <span
            key={rows[i].d}
            className={`absolute top-full -translate-x-1/2 whitespace-nowrap pt-2.5 ${n % 2 ? "hidden @2xl:block" : ""}`}
            style={{ left: percent(at(i)) }}
          >
            {shortDateUTC(rows[i].d)}
          </span>
        ))}
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path ref={line} className="line-draw" stroke="var(--accent)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          {/* Keyed so a new city's dots fade in while the line moves to meet them. */}
          <path
            key={subject}
            className="fade-in"
            stroke="var(--color-foreground)"
            strokeWidth={4}
            vectorEffect="non-scaling-stroke"
            d={rows.map((r, i) => `M${(at(i) * 1000).toFixed(1)} ${(((top - r.settled) / span) * 1000).toFixed(1)}h.01`).join("")}
          />
        </svg>
      </div>
    </div>
  );
});

const percent = (value: number) => `${value * 100}%`;

/** The chosen day on the plot: a hairline, the forecast, the official high, and
    the miss as the bar between them. Positions are 0-1 across the plot and move
    as percentage transforms, so a resize needs no work. */
function Crosshair({
  x,
  forecast,
  settled,
  active,
  subject,
}: {
  x: number;
  forecast: number;
  settled: number;
  active: boolean;
  subject: string;
}) {
  const reduce = useReducedMotion();
  const at = useMotionValue(x);
  const forecastY = useMotionValue(forecast);
  const settledY = useMotionValue(settled);
  const shown = useRef(subject);

  useEffect(() => {
    // A new city travels with the line's own timing; a new day snaps across.
    const glide = shown.current === subject
      ? ({ type: "spring", stiffness: 900, damping: 60 } as const)
      : ({ duration: 0.4, ease: [0.165, 0.84, 0.44, 1] } as const);
    shown.current = subject;
    const moves: [MotionValue<number>, number][] = [[at, x], [forecastY, forecast], [settledY, settled]];
    for (const [value, target] of moves) {
      if (reduce) value.jump(target);
      else animate(value, target, glide);
    }
  }, [at, forecastY, settledY, x, forecast, settled, subject, reduce]);

  const left = useTransform(at, percent);
  const forecastTop = useTransform(forecastY, percent);
  const settledTop = useTransform(settledY, percent);
  const missTop = useTransform(() => percent(Math.min(forecastY.get(), settledY.get())));
  const missSize = useTransform(() => Math.abs(forecastY.get() - settledY.get()));

  return (
    <motion.div aria-hidden="true" className="fade-in pointer-events-none absolute inset-0" style={{ x: left, animationDelay: "300ms" }}>
      <span
        className={`absolute inset-y-0 -left-px w-px bg-foreground transition-opacity duration-200 ${active ? "opacity-40" : "opacity-15"}`}
      />
      <motion.span className="absolute inset-y-0 -left-[2.5px] w-1 origin-top bg-accent/45" style={{ y: missTop, scaleY: missSize }} />
      <Mark y={forecastTop} className="bg-accent" />
      <Mark y={settledTop} className="bg-foreground" />
    </motion.div>
  );
}

function Mark({ y, className }: { y: MotionValue<string>; className: string }) {
  return (
    <motion.span className="absolute inset-0" style={{ y }}>
      <span className={`absolute -left-[5.5px] -top-[5px] size-2.5 rounded-full ring-2 ring-surface ${className}`} />
    </motion.span>
  );
}

/** The chosen day in figures, in the same place whatever day it is. The slider's
    value text says the same thing to a screen reader. */
function Readout({ row }: { row: Row }) {
  const temperature = useTemperature();
  const [month, day] = shortDateUTC(row.d).split(" ");
  const miss = temperature.round(temperature.delta(row.forecastF - row.settledF), 1);
  const roll = (value: number, digits = 1) => (
    <AnimatedNumber
      quick
      value={value}
      format={{ minimumFractionDigits: digits, maximumFractionDigits: digits }}
      suffix={temperature.symbol}
    />
  );
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-[1fr_1fr_1fr_1.6fr]">
      <Cell label="Day">
        <span className="inline-block mr-[0.22em] min-w-[1.8em]">{month}</span>
        <AnimatedNumber quick value={Number(day)} />
      </Cell>
      <Cell label="Forecast" dot="bg-accent">{roll(row.forecast)}</Cell>
      <Cell label="Official high" dot="bg-foreground">{roll(row.settled, temperature.unit === "C" ? 1 : 0)}</Cell>
      <Cell label="Miss" dot="bg-accent/45">
        {roll(Math.abs(miss))}
        <span className="ml-1.5 font-sans text-sm font-normal tracking-normal text-muted">
          {miss === 0 ? "" : miss < 0 ? "too cold" : "too warm"}
        </span>
      </Cell>
    </div>
  );
}

function Cell({ label, dot, children }: { label: string; dot?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs text-muted">
        {dot && <span className={`size-2 shrink-0 rounded-full ${dot}`} />}
        {label}
      </p>
      <p className="tnum whitespace-nowrap text-2xl font-semibold tracking-tight text-foreground">{children}</p>
    </div>
  );
}
