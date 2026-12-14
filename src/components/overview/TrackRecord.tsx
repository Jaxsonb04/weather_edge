import { useMemo, useState } from "react";
import { Skeleton } from "@heroui/react/skeleton";
import { BarChart } from "@heroui-pro/react/bar-chart";
import { ChartTooltip } from "@heroui-pro/react/chart-tooltip";
import { LineChart } from "@heroui-pro/react/line-chart";
import { Segment } from "@heroui-pro/react/segment";
import { Widget } from "@heroui-pro/react/widget";
import { round1, shortDateUTC } from "../../lib/data";
import { dayRange } from "../../lib/incidents";
import { biasWording, histogramSummary, useTrackRecord, type Lead } from "../../lib/trackRecord";
import { useTemperature } from "../../lib/units";
import { useChartDraw } from "../../lib/useChartDraw";
import { CitySelect } from "./CitySelect";
import { SectionHeading } from "../ui/SectionHeading";
import { Stat } from "../ui/Stat";
import "../../styles/pro-track-record.css";

const LEAD_WORD: Record<Lead, string> = { "1": "next-day", "2": "two-day" };

/** A signed difference with a real minus sign: "+1.1°", "−0.6°", "0°". */
const signed = (text: string) => (text.startsWith("-") ? `−${text.slice(1)}` : text === "0°" ? text : `+${text}`);

interface TrackRecordProps {
  selected: string;
  onSelect: (slug: string) => void;
}

/** How close the forecasts came to the settled high, over the whole run. */
export function TrackRecord({ selected, onSelect }: TrackRecordProps) {
  const { data, error } = useTrackRecord();
  const [lead, setLead] = useState<Lead>("1");
  const temperature = useTemperature();
  const draw = useChartDraw();
  const diff = (df: number) => temperature.diff(df);
  const stats = data?.leads[lead];
  const bins = data?.error_histogram[lead] ?? [];
  const clip = data?.histogram_clip_f ?? 8;

  const binLabel = (errorF: number) =>
    errorF <= -clip ? `≤${signed(diff(-clip))}` : errorF >= clip ? `≥${signed(diff(clip))}` : signed(diff(errorF));

  return (
    <section id="track-record" aria-labelledby="track-record-title" className="min-w-0 scroll-mt-24">
      <SectionHeading
        id="track-record-title"
        title="Forecast vs settled"
        sub={
          data && stats
            ? `${stats.n.toLocaleString()} ${LEAD_WORD[lead]} forecasts, ${dayRange(data.period.first_target_date, data.period.last_target_date)}, 2026, scored against the NWS climate report each market settled on`
            : "Every scored forecast against the NWS climate report each market settled on"
        }
        action={
          <Segment aria-label="Forecast lead" size="sm" selectedKey={lead} onSelectionChange={(key) => setLead(String(key) as Lead)}>
            <Segment.Item id="1">Next-day</Segment.Item>
            <Segment.Item id="2">Two-day</Segment.Item>
          </Segment>
        }
      />

      {error && !data ? (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-6 text-center text-sm text-muted">
          Couldn't load the forecast track record. Reload the page to try again.
        </p>
      ) : !data || !stats ? (
        <div role="status" aria-label="Loading the forecast track record" className="grid gap-4 lg:grid-cols-2">
          <Skeleton animationType="none" className="h-[26rem] rounded-3xl" />
          <Skeleton animationType="none" className="h-[26rem] rounded-3xl" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <Widget className="min-w-0">
              <Widget.Header>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Widget.Title>Size of the miss</Widget.Title>
                  <Widget.Description>Forecast minus settled high, all cities</Widget.Description>
                </div>
              </Widget.Header>
              <Widget.Content className="flex flex-col gap-5">
                <div className="flex flex-wrap gap-x-8 gap-y-4">
                  <Stat label="Average miss" value={diff(stats.mae_f)} />
                  <Stat label={`Within ${temperature.diff(2, 1, true)}`} value={`${stats.within_2f_pct.toFixed(1)}%`} />
                  <Stat label={`Within ${temperature.diff(1, 1, true)}`} value={`${stats.within_1f_pct.toFixed(1)}%`} />
                  <Stat label="Bias" value={biasWording(stats.bias_f, diff)} />
                </div>
                <div role="img" aria-label={histogramSummary(bins, stats, diff)}>
                  <BarChart data={bins} height={200}>
                    <BarChart.Grid vertical={false} />
                    <BarChart.XAxis dataKey="error_f" tickMargin={8} interval={1} tickFormatter={(v: number | string) => binLabel(Number(v))} />
                    <BarChart.YAxis width={40} tickFormatter={(v: number) => v.toLocaleString()} />
                    <BarChart.Bar {...draw} dataKey="days" name="Days" fill="var(--accent)" radius={[3, 3, 0, 0]} />
                    <BarChart.Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0]?.payload as { error_f: number; days: number };
                        return (
                          <ChartTooltip>
                            <ChartTooltip.Header>Miss {binLabel(row.error_f)}</ChartTooltip.Header>
                            <ChartTooltip.Item>
                              <ChartTooltip.Label>Days</ChartTooltip.Label>
                              <ChartTooltip.Value>{row.days.toLocaleString()}</ChartTooltip.Value>
                            </ChartTooltip.Item>
                          </ChartTooltip>
                        );
                      }}
                    />
                  </BarChart>
                </div>
                <p className="text-xs leading-relaxed text-muted">
                  Each bar counts forecasts by their miss, rounded to the nearest whole °F. Left of zero, the
                  forecast was too cold; right of zero, too warm.
                </p>
              </Widget.Content>
            </Widget>

            <CityTrackChart data={data} lead={lead} selected={selected} onSelect={onSelect} />
          </div>

          <CityTable data={data} />
        </div>
      )}
    </section>
  );
}

function CityTrackChart({
  data,
  lead,
  selected,
  onSelect,
}: {
  data: NonNullable<ReturnType<typeof useTrackRecord>["data"]>;
  lead: Lead;
  selected: string;
  onSelect: (slug: string) => void;
}) {
  const temperature = useTemperature();
  const draw = useChartDraw();
  const options = useMemo(
    () =>
      [...data.cities]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => ({ slug: c.slug, name: c.name, series_ticker: c.station_id })),
    [data.cities],
  );
  const city = data.cities.find((c) => c.slug === selected) ?? data.cities.find((c) => c.slug === "sfo") ?? data.cities[0];
  const key = lead === "1" ? "p1" : "p2";
  const rows = useMemo(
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
  const values = rows.flatMap((r) => [r.forecast, r.settled]);
  const step = values.length && Math.max(...values) - Math.min(...values) > 30 ? 10 : 5;
  const lo = values.length ? Math.floor((Math.min(...values) - 1) / step) * step : 0;
  const hi = values.length ? Math.ceil((Math.max(...values) + 1) / step) * step : step;
  const ticks = Array.from({ length: (hi - lo) / step + 1 }, (_, i) => lo + i * step);
  const misses = rows.map((r) => r.forecastF - r.settledF);
  const mae = misses.length ? misses.reduce((sum, m) => sum + Math.abs(m), 0) / misses.length : null;
  const worstIdx = misses.reduce((best, m, i) => (Math.abs(m) > Math.abs(misses[best]) ? i : best), 0);
  const label = rows.length
    ? `${city?.name}: ${rows.length} ${LEAD_WORD[lead]} forecasts plotted as a line against the settled high as dots, ` +
      `${shortDateUTC(rows[0].d)} to ${shortDateUTC(rows.at(-1)!.d)}. Average miss ${temperature.diff(mae, 1, true)}; ` +
      `the largest was ${temperature.diff(Math.abs(misses[worstIdx]), 1, true)} too ${misses[worstIdx] < 0 ? "cold" : "warm"} on ${shortDateUTC(rows[worstIdx].d)}.`
    : `${city?.name}: no scored ${LEAD_WORD[lead]} forecasts.`;

  return (
    <Widget className="min-w-0">
      <Widget.Header className="flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Widget.Title>{city?.name ?? "City"}, day by day</Widget.Title>
          <Widget.Description>
            {rows.length ? `${rows.length} days · average miss ${temperature.diff(mae, 1, true)}` : "No scored days"}
          </Widget.Description>
        </div>
        <CitySelect cities={options} selected={city?.slug ?? selected} onSelect={onSelect} />
      </Widget.Header>
      <Widget.Content className="flex flex-col gap-3">
        <Widget.Legend className="flex-wrap">
          <Widget.LegendItem color="var(--accent)">{LEAD_WORD[lead]} forecast</Widget.LegendItem>
          <Widget.LegendItem color="var(--color-foreground)">settled high</Widget.LegendItem>
        </Widget.Legend>
        <div role="img" aria-label={label}>
          <LineChart data={rows} height={248} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <LineChart.Grid vertical={false} />
            <LineChart.XAxis dataKey="d" tickMargin={8} minTickGap={28} tickFormatter={(v: string) => shortDateUTC(v)} />
            <LineChart.YAxis width={40} domain={[lo, hi]} ticks={ticks} tickFormatter={(v: number) => `${v}°`} />
            <LineChart.Line {...draw} dataKey="forecast" name="Forecast" stroke="var(--accent)" strokeWidth={2} dot={false} type="monotone" />
            <LineChart.Line
              {...draw}
              dataKey="settled"
              name="Settled"
              stroke="none"
              dot={{ r: 2, fill: "var(--color-foreground)", stroke: "none" }}
              activeDot={{ r: 4, fill: "var(--color-foreground)", stroke: "none" }}
              type="linear"
            />
            <LineChart.Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof rows)[number];
                return (
                  <ChartTooltip>
                    <ChartTooltip.Header>{shortDateUTC(row.d)}</ChartTooltip.Header>
                    <ChartTooltip.Item>
                      <ChartTooltip.Indicator color="var(--accent)" />
                      <ChartTooltip.Label>Forecast</ChartTooltip.Label>
                      <ChartTooltip.Value>{temperature.temp(row.forecastF, 1, true)}</ChartTooltip.Value>
                    </ChartTooltip.Item>
                    <ChartTooltip.Item>
                      <ChartTooltip.Indicator color="var(--color-foreground)" />
                      <ChartTooltip.Label>Settled</ChartTooltip.Label>
                      <ChartTooltip.Value>{temperature.temp(row.settledF, 1, true)}</ChartTooltip.Value>
                    </ChartTooltip.Item>
                    <ChartTooltip.Item>
                      <ChartTooltip.Label>Miss</ChartTooltip.Label>
                      <ChartTooltip.Value>{signed(temperature.diff(row.forecastF - row.settledF, 1, true))}</ChartTooltip.Value>
                    </ChartTooltip.Item>
                  </ChartTooltip>
                );
              }}
            />
          </LineChart>
        </div>
      </Widget.Content>
    </Widget>
  );
}

function CityTable({ data }: { data: NonNullable<ReturnType<typeof useTrackRecord>["data"]> }) {
  const temperature = useTemperature();
  const diff = (df: number) => temperature.diff(df);
  const most = Math.max(...data.cities.map((c) => c.n));
  const joinedLate = data.cities.some((c) => c.n < most / 2);
  return (
    <Widget className="min-w-0">
      <Widget.Header>
        <div className="flex min-w-0 flex-col gap-0.5">
          <Widget.Title id="track-record-cities">By city</Widget.Title>
          <Widget.Description>
            Next-day forecasts, closest first{joinedLate ? " · cities with fewer days joined in November" : ""}
          </Widget.Description>
        </div>
      </Widget.Header>
      <Widget.Content>
        <div className="overflow-x-auto">
          <table aria-labelledby="track-record-cities" className="w-full min-w-[30rem] text-sm">
            <thead>
              <tr className="border-b border-separator text-left text-xs text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">City</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Days</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Average miss</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Within {temperature.diff(2, 1, true)}</th>
                <th scope="col" className="py-2 text-right font-medium">Bias</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-separator">
              {data.cities.map((c) => (
                <tr key={c.slug}>
                  <th scope="row" className="py-2 pr-3 text-left font-medium text-foreground">{c.name}</th>
                  <td className="tnum py-2 pr-3 text-right text-muted">{c.n}</td>
                  <td className="tnum py-2 pr-3 text-right font-medium text-foreground">{diff(c.mae_f)}</td>
                  <td className="tnum py-2 pr-3 text-right text-muted">{c.within_2f_pct.toFixed(1)}%</td>
                  <td className="tnum py-2 text-right text-muted">{biasWording(c.bias_f, diff)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Widget.Content>
    </Widget>
  );
}
