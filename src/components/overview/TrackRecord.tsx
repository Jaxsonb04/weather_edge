import { memo, useEffect, useRef, useState } from "react";
import { Skeleton } from "@heroui/react/skeleton";
import { BarChart } from "@heroui-pro/react/bar-chart";
import { Segment } from "@heroui-pro/react/segment";
import { Widget } from "@heroui-pro/react/widget";
import { dayRange } from "../../lib/incidents";
import { biasWording, histogramSummary, LEAD_WORD, useTrackRecord, type Lead, type TrackRecord as TrackRecordData } from "../../lib/trackRecord";
import { useTemperature } from "../../lib/units";
import { useChartDraw } from "../../lib/useChartDraw";
import { useScrub } from "../../lib/useScrub";
import { CityTrackChart } from "./CityTrackChart";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Stat } from "../ui/Stat";
import "../../styles/pro-track-record.css";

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
  const diff = (df: number) => temperature.diff(df);
  const stats = data?.leads[lead];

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
          <Reveal className="grid min-w-0 gap-4 lg:grid-cols-2">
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
                <ErrorHistogram data={data} lead={lead} />
                <p className="text-xs leading-relaxed text-muted">
                  Each bar counts forecasts by their miss, rounded to the nearest whole °F. Left of zero, the
                  forecast was too cold; right of zero, too warm.
                </p>
              </Widget.Content>
            </Widget>

            <CityTrackChart data={data} lead={lead} selected={selected} onSelect={onSelect} />
          </Reveal>

          <Reveal>
            <CityTable data={data} />
          </Reveal>
        </div>
      )}
    </section>
  );
}

const PLOT = { left: 40, right: 8, top: 8, bottom: 28 };

const ErrorBars = memo(function ErrorBars({ data, lead }: { data: TrackRecordData; lead: Lead }) {
  const temperature = useTemperature();
  const draw = useChartDraw(lead);
  const clip = data.histogram_clip_f;
  const tick = (errorF: number) => {
    const text = signed(temperature.diff(errorF));
    return errorF <= -clip ? `≤${text}` : errorF >= clip ? `≥${text}` : text;
  };
  return (
    <BarChart data={data.error_histogram[lead]} height={200} margin={{ top: PLOT.top, right: PLOT.right, bottom: 0, left: 0 }}>
      <BarChart.Grid vertical={false} />
      <BarChart.XAxis dataKey="error_f" height={PLOT.bottom} tickMargin={8} interval={1} tickFormatter={(v: number | string) => tick(Number(v))} />
      <BarChart.YAxis width={PLOT.left} tickFormatter={(v: number) => v.toLocaleString()} />
      <BarChart.Bar {...draw} dataKey="days" name="Days" fill="var(--accent)" radius={[3, 3, 0, 0]} />
    </BarChart>
  );
});

/** How many forecasts missed by how much. Pointing at a bar reads its count. */
function ErrorHistogram({ data, lead }: { data: TrackRecordData; lead: Lead }) {
  const temperature = useTemperature();
  const chart = useRef<HTMLDivElement>(null);
  const diff = (df: number) => temperature.diff(df);
  const bins = data.error_histogram[lead];
  const clip = data.histogram_clip_f;
  const total = bins.reduce((sum, bin) => sum + bin.days, 0);
  // Rests on the most common miss until someone points at another.
  const [chosen, setChosen] = useState<number | null>(null);
  const index = chosen ?? bins.reduce((best, bin, i) => (bin.days > bins[best].days ? i : best), 0);
  const bin = bins[index];
  const { active, props: scrub } = useScrub({ count: bins.length, index, onChange: setChosen, layout: "bands" });

  // Marked on the drawn bars: re-rendering Recharts on every move would replace them.
  useEffect(() => {
    chart.current
      ?.querySelectorAll(".recharts-bar-rectangle")
      .forEach((bar, i) => bar.toggleAttribute("data-on", i === index));
  });

  const size = `${diff(Math.abs(bin.error_f))}${Math.abs(bin.error_f) >= clip ? " or more" : ""}`;
  const meaning = bin.error_f === 0 ? "were right to the degree" : `were ${size} too ${bin.error_f < 0 ? "cold" : "warm"}`;
  const share = `${((bin.days / total) * 100).toFixed(1)}%`;

  return (
    <div className="flex flex-col gap-3">
      <p aria-hidden="true" className="tnum flex items-baseline gap-2 text-sm text-muted">
        <span className="text-2xl font-semibold tracking-tight text-foreground">
          <AnimatedNumber quick value={bin.days} />
        </span>
        <span>
          {meaning} · {share}
        </span>
      </p>
      <div className="relative">
        <div ref={chart} role="img" aria-label={histogramSummary(bins, data.leads[lead], diff)} className="histogram" data-active={active || undefined}>
          <ErrorBars data={data} lead={lead} />
        </div>
        <div
          {...scrub}
          aria-label="Size of the miss"
          aria-valuetext={`${bin.days.toLocaleString()} forecasts ${meaning}, ${share}`}
          className="absolute touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--focus)]"
          style={PLOT}
        />
      </div>
    </div>
  );
}

function CityTable({ data }: { data: TrackRecordData }) {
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
