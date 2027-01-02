import { useState, type ReactNode } from "react";
import { Card } from "@heroui/react/card";
import { Chip } from "@heroui/react/chip";
import { Skeleton } from "@heroui/react/skeleton";
import { KPIGroup } from "@heroui-pro/react/kpi-group";
import { Timeline } from "@heroui-pro/react/timeline";
import { Icon } from "@iconify/react/offline";
import { AUTOMATED_TESTS, LIQUIDITY, PAPER_ORDERS, SAME_DAY_FIX, VS_MARKET, VS_NWS_BLEND } from "../../lib/story";
import { useTrackRecord } from "../../lib/trackRecord";
import { useTemperature } from "../../lib/units";
import { CityTrackChart } from "../overview/CityTrackChart";
import { Comparison } from "../ui/Comparison";
import { LinkButton } from "../ui/LinkButton";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import "../../styles/pro-overview.css";

const troubles = (degrees: (df: number) => string) => [
  {
    title: "My model was too sure of itself",
    when: "June – October",
    icon: "solar:graph-up-linear",
    broke: "It gave the trades it picked a 90% chance of winning. Only 80% won, and I had paid as if 79% would. Almost the whole advantage was imaginary.",
    changed: "Started a separate paper trial that used only market prices, with its rules fixed in advance. It lost money too.",
  },
  {
    title: "Same-day forecasts ran cold",
    when: "Found November 7",
    icon: "solar:temperature-linear",
    broke: "I mixed the high so far into the forecast all morning, before the day had warmed up. That pulled the published number too low.",
    changed: `Stopped doing that before 2 p.m. Replayed over ${SAME_DAY_FIX.stationHours.toLocaleString()} station-hours, the average miss fell from ${degrees(SAME_DAY_FIX.beforeF)} to ${degrees(SAME_DAY_FIX.afterF)}.`,
  },
  {
    title: "Five days of silent failure",
    when: "October 27 – November 1",
    icon: "solar:bell-off-linear",
    broke: "One market sent text where my code expected a number. About 1,300 scans crashed in a row and no orders were placed, while my health check still said everything was fine.",
    changed: "Isolated each account so one failure can't stop the rest, and made the health check look for successful scans, not just running timers.",
  },
  {
    title: "The data outgrew the server",
    when: "September",
    icon: "solar:database-linear",
    broke: "The trade database hit 30.6 GB, too big to back up before a release. My cleanup job reread nearly the whole file for every batch and timed out after an hour.",
    changed: "Rewrote it to find the duplicates once. It removed 2.4 million rows and cut the file to 17.9 GB, with every table checked before the swap.",
  },
];

const LESSONS = [
  {
    title: "Compare with the market first",
    text: "A good forecast is worth little if the price already knows it.",
  },
  {
    title: "A win rate is not a profit",
    text: "98.6% of the positions I held to settlement won. Overall, there was still no clear profit.",
  },
  {
    title: "Watch the output, not the process",
    text: "My timers kept running for five days while every scan failed.",
  },
];

function Finding({ id, title, sub, children, note }: { id: string; title: string; sub: string; children: ReactNode; note: string }) {
  return (
    <section aria-labelledby={id} className="flex h-full min-w-0 flex-col">
      <SectionHeading id={id} title={title} sub={sub} />
      <Card className="flex-1 justify-between gap-5 p-5 sm:p-6">
        {children}
        <p className="text-pretty text-sm leading-relaxed text-muted">{note}</p>
      </Card>
    </section>
  );
}

/** HeroUI's KPI tile by its own classes: the component also imports Recharts for
    a sparkline this page never shows, about 90 KiB on the landing page. */
function Tile({ title, aside, className, children }: { title: string; aside?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <Card data-slot="kpi" className={`kpi min-w-0 bg-surface ${className ?? ""}`}>
      <div className="kpi__header flex-wrap justify-between gap-x-4">
        <p className={`kpi__title ${aside ? "" : "text-xs"}`}>{title}</p>
        {aside}
      </div>
      {children}
    </Card>
  );
}

/** The front page: what I built, what worked, what broke and why it stopped. */
export function StoryView() {
  const temperature = useTemperature();
  const { data: record, error } = useTrackRecord();
  const [city, setCity] = useState("chi");
  const nextDay = record?.leads["1"];

  const achievements = [
    { title: "Average miss", value: nextDay && temperature.fixed(nextDay.mae_f), hint: "next-day, over the full season" },
    { title: `Within ${temperature.diff(2, 1, true)}`, value: nextDay && `${nextDay.within_2f_pct.toFixed(1)}%`, hint: "of next-day forecasts" },
    { title: "Forecasts scored", value: nextDay?.n.toLocaleString(), hint: "next-day, against the official high" },
    { title: "Paper orders", value: PAPER_ORDERS.toLocaleString(), hint: "recorded and archived" },
    { title: "Automated tests", value: AUTOMATED_TESTS.toLocaleString(), hint: "passing in the November release" },
  ];

  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <Chip size="sm" variant="soft" color="accent"><Chip.Label>Solo student project</Chip.Label></Chip>
            <Chip size="sm" variant="soft"><Chip.Label>June – December 2026</Chip.Label></Chip>
          </div>
          <h1
            id="story-page-title"
            tabIndex={-1}
            className="scroll-mt-24 text-balance text-4xl font-semibold leading-[1.02] tracking-tight text-foreground focus:outline-none sm:text-5xl lg:text-6xl"
          >
            <span className="block">I forecast the weather in 20&nbsp;cities.</span>{" "}
            <span className="block text-[color:var(--accent-text)]">The market did better.</span>
          </h1>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted">
              WeatherEdge turned eight weather models into one daily forecast per city, then tested it with paper trades in
              prediction markets. The forecasts were good. The prices were better, and I found no clear profit.
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <LinkButton href="#/overview" external={false} variant="primary">
                Explore the forecasts <Icon icon="solar:arrow-right-linear" className="nudge" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="#/lab" external={false} variant="tertiary">Open the Strategy Lab</LinkButton>
            </div>
          </div>
        </div>
        {record ? (
          <CityTrackChart data={record} lead="1" selected={city} onSelect={setCity} />
        ) : error ? (
          <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-6 text-center text-sm text-muted">
            Couldn't load the forecast record. Reload the page to try again.
          </p>
        ) : (
          <Skeleton animationType="none" className="h-[29rem] rounded-2xl" aria-label="Loading the forecast record" />
        )}
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 pb-20 sm:px-6 lg:px-8">
        <section aria-labelledby="achievements" className="min-w-0">
          <SectionHeading id="achievements" title="Achievements" sub="What worked, running unattended on AWS with a market scan every 5 minutes" />
          <Reveal>
            <KPIGroup className="grid grid-cols-2 gap-px bg-separator sm:grid-cols-3">
              <Tile
                className="col-span-2 p-5 sm:row-span-2 sm:p-6"
                title="Closer than the Weather Service"
                aside={<p className="text-xs text-muted">Same {VS_NWS_BLEND.stationDays.toLocaleString()} station-days</p>}
              >
                <div className="flex flex-1 flex-col justify-center">
                  <Comparison
                    rows={[
                      {
                        label: "My average miss",
                        value: temperature.fixed(VS_NWS_BLEND.mineF),
                        amount: VS_NWS_BLEND.mineF,
                        mine: true,
                        note: `${temperature.fixed(VS_NWS_BLEND.nwsF - VS_NWS_BLEND.mineF)} closer`,
                      },
                      { label: "Weather Service blend", value: temperature.fixed(VS_NWS_BLEND.nwsF), amount: VS_NWS_BLEND.nwsF },
                    ]}
                  />
                </div>
              </Tile>
              {achievements.map((item) => (
                <Tile key={item.title} title={item.title} className="last:col-span-2 sm:p-5 sm:last:col-span-1">
                  <div className="kpi__content content-start items-start">
                    <span className="tnum text-3xl font-semibold leading-tight tracking-tight">{item.value ?? "—"}</span>
                    <p className="mt-1 text-xs leading-relaxed text-muted [grid-column:1/-1]">{item.hint}</p>
                  </div>
                </Tile>
              ))}
            </KPIGroup>
          </Reveal>
        </section>

        <section aria-labelledby="trouble" className="min-w-0">
          <SectionHeading id="trouble" title="Trouble along the way" sub="The four biggest problems, and what I did about each" />
          <Reveal>
            <Card className="p-5 sm:p-6">
              <Timeline className="[--timeline-item-gap:1.75rem]">
                {troubles(temperature.fixed).map((item) => (
                  <Timeline.Item key={item.title}>
                    <Timeline.Marker aria-hidden="true"><Icon icon={item.icon} /></Timeline.Marker>
                    <Timeline.Content className="gap-x-8 gap-y-2 pt-0.5 text-sm leading-relaxed md:grid md:grid-cols-[13.5rem_1fr_1fr]">
                      <div>
                        <h3 className="font-semibold text-foreground">{item.title}</h3>
                        <p className="text-xs text-muted">{item.when}</p>
                      </div>
                      <p className="text-pretty text-foreground"><span className="sr-only">What broke: </span>{item.broke}</p>
                      <p className="flex gap-2 text-pretty text-muted">
                        <Icon icon="solar:check-circle-linear" className="mt-[3px] size-4 shrink-0 text-success" aria-hidden="true" />
                        <span><span className="sr-only">What I changed: </span>{item.changed}</span>
                      </p>
                    </Timeline.Content>
                  </Timeline.Item>
                ))}
              </Timeline>
            </Card>
          </Reveal>
        </section>

        <div className="grid gap-x-4 gap-y-16 lg:grid-cols-2">
          <Reveal>
            <Finding
              id="roadblock"
              title="The final roadblock"
              sub="The market price was already the better forecast"
              note={`Same ${VS_MARKET.eventHours.toLocaleString()} city-and-hour pairs, a day ahead, September 17 to November 1. In the best blend of the two, my forecast earned 0% to 3% of the weight from 42 to 15 hours before settlement.`}
            >
              <Comparison
                rows={[
                  {
                    label: "Market price, average miss",
                    value: temperature.fixed(VS_MARKET.marketF),
                    amount: VS_MARKET.marketF,
                    note: `${temperature.fixed(VS_MARKET.mineF - VS_MARKET.marketF)} closer`,
                  },
                  { label: "My forecast, average miss", value: temperature.fixed(VS_MARKET.mineF), amount: VS_MARKET.mineF, mine: true },
                ]}
              />
            </Finding>
          </Reveal>
          <Reveal delay={0.06}>
            <Finding
              id="scale"
              title="Why it's hard to scale"
              sub="There was almost nothing for sale"
              note="Separate medians for trades my main account approved in July. More money doesn't create more contracts."
            >
              <Comparison
                rows={[
                  { label: "Contracts I wanted per trade", value: String(LIQUIDITY.wanted), amount: LIQUIDITY.wanted, mine: true },
                  {
                    label: "Contracts for sale",
                    value: String(LIQUIDITY.forSale),
                    amount: LIQUIDITY.forSale,
                    note: `limited ${LIQUIDITY.limitedPct}% of trades`,
                  },
                ]}
              />
            </Finding>
          </Reveal>
        </div>

        <section aria-labelledby="lessons" className="min-w-0">
          <SectionHeading id="lessons" title="What I learned" />
          <ul className="grid gap-4 md:grid-cols-3">
            {LESSONS.map((lesson, i) => (
              <li key={lesson.title} className="min-w-0">
                <Reveal delay={i * 0.06} className="h-full">
                  <Card className="h-full p-5 sm:p-6">
                    <Card.Header className="gap-2">
                      <Card.Title className="text-balance font-display text-lg font-semibold leading-snug tracking-tight">{lesson.title}</Card.Title>
                      <Card.Description className="text-pretty leading-relaxed">{lesson.text}</Card.Description>
                    </Card.Header>
                  </Card>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
