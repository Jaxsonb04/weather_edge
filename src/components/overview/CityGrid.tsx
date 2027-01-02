import { useMemo } from "react";
import { Skeleton } from "@heroui/react/skeleton";
import { SharedElement, SharedElementTransition } from "react-aria-components";
import {
  cityFreshness,
  cityNextForecast,
  predictedHigh,
  shortDateUTC,
  tempColor,
  type City,
  type CitiesData,
  type CityForecast,
  type Target,
} from "../../lib/data";
import { usePublication } from "../../lib/publication";
import { seasonPaths, useTrackRecord } from "../../lib/trackRecord";
import { useTemperature } from "../../lib/units";

const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5";
/** The season line's drawing box, px. */
const SEASON = { width: 84, height: 32 };
const DOT_TONE: Record<string, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** The flagship market signal republishes San Francisco's settlement-day high
    after folding in the day's observed high so far, so it can differ by degrees
    from the plain EMOS issue the coverage artifact carries for the same date.
    Both overview surfaces reconcile against this, so one page never shows two
    different highs for one city. Bracket-level signal data is SFO-only. */
export interface IntradayLock {
  slug: string;
  targetDate: string;
  /** The intraday-updated high (°F) — the number the hero dial shows. */
  highF: number;
}

/** Below this the two artifacts agree at any precision the page renders. */
const LOCK_EPSILON_F = 0.05;

/** Build the flagship reconciliation from the current signal targets, or null
    when no published target carries an intraday update. */
export function flagshipIntradayLock(targets: Target[]): IntradayLock | null {
  for (const target of targets) {
    if (!target.intraday) continue;
    const high = predictedHigh(target);
    if (high == null) continue;
    return { slug: "sfo", targetDate: target.target_date, highF: high };
  }
  return null;
}

/** The EMOS ensemble mean behind a published high, or null when the published
    high IS that mean. On a settlement day the coverage artifact has already
    folded the observed high into `predicted_high_f` for every city — not only
    the flagship — and keeps the pre-update mean beside it, so a card must never
    present the served number as the plain N-model forecast. */
function emosIssue(forecast: CityForecast): number | null {
  const pre = forecast.predicted_high_f_pre_intraday;
  if (forecast.intraday_update?.applied !== true || typeof pre !== "number") return null;
  return Math.abs(pre - forecast.predicted_high_f) >= LOCK_EPSILON_F ? pre : null;
}

/** The high to display for one city forecast. `baselineF` is the EMOS issue
    behind it, set only when the intraday update actually moved the number, so
    callers label the adjustment instead of silently swapping one published
    figure for the other. `source` says WHICH publisher moved it: only San
    Francisco has a flagship market signal, so copy that credits the flagship is
    false for the other nineteen cities, whose fold-in comes from the coverage
    artifact itself. */
export function lockedHigh(
  slug: string | undefined,
  forecast: CityForecast,
  lock: IntradayLock | null | undefined,
): { highF: number; baselineF: number | null; source: "flagship" | "coverage" } {
  const issue = emosIssue(forecast);
  if (!lock || lock.slug !== slug || lock.targetDate !== forecast.target_date) {
    return { highF: forecast.predicted_high_f, baselineF: issue, source: "coverage" };
  }
  const moved = Math.abs(lock.highF - forecast.predicted_high_f) >= LOCK_EPSILON_F;
  // When the flagship lock moves the card's number, the honest baseline is
  // still the ensemble mean, not the coverage artifact's own post-intraday high.
  return {
    highF: lock.highF,
    baselineF: moved ? issue ?? forecast.predicted_high_f : issue,
    source: moved ? "flagship" : "coverage",
  };
}

function CityCard({
  city,
  isActive,
  onSelect,
  currentStateAvailable,
  intradayLock,
  season,
}: {
  city: City;
  isActive: boolean;
  onSelect: () => void;
  currentStateAvailable: boolean;
  intradayLock: IntradayLock | null;
  /** SVG path of the season's settled highs; absent until the record loads. */
  season?: string;
}) {
  const temperature = useTemperature();
  const fc = cityNextForecast(city);
  const display = fc ? lockedHigh(city.slug ?? city.series_ticker, fc, intradayLock) : null;
  const preLockHighF = display?.baselineF ?? null;
  const fresh = cityFreshness(city.forecasts);
  const settled = city.latest_settlement;
  // Live and Research are economically separate paper accounts, so their books
  // are reported side by side and never summed into one headline count.
  const live = city.books?.live;
  const research = city.books?.research;
  const liveOpen = live?.open_positions ?? 0;
  const liveResting = live?.resting_orders ?? 0;
  const researchOpen = research?.open_positions ?? 0;
  const researchResting = research?.resting_orders ?? 0;
  const hasBookActivity =
    liveOpen > 0 || liveResting > 0 || researchOpen > 0 || researchResting > 0;
  const scans = city.books?.decisions_24h ?? 0;

  return (
    // No aria-label here: role=button computes its name from content, and an
    // aria-label would REPLACE every number on the card in the accessibility
    // tree — a screen reader would hear twenty identical "show city detail"
    // buttons and none of the forecast, settlement or book figures.
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onSelect}
      className={`city-card relative flex h-full w-full cursor-pointer flex-col gap-3 rounded-2xl p-4 text-left shadow-surface transition-[translate,scale,background-color] duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 ${
        isActive ? "z-10 bg-surface" : "bg-surface hover:bg-surface-hover"
      }`}
    >
        {/* One ring for the whole grid: it slides from the old card to this one. */}
        <SharedElement name="city" isVisible={isActive} aria-hidden="true" className="slide-marker inset-0 rounded-2xl ring-2 ring-accent" />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{city.name ?? "—"}</p>
            <p className="text-xs text-muted">{city.station_id ?? "—"}</p>
          </div>
          <span
            role="img"
            aria-label={fresh.label}
            title={fresh.label}
            className={`mt-1 size-2 shrink-0 rounded-full ${DOT_TONE[fresh.tone] ?? "bg-muted"}`}
          />
        </div>

        <div>
          <div className="relative flex items-baseline gap-1.5">
            {fc && display ? (
              <>
                <span
                  className="tnum text-3xl font-semibold leading-none tracking-tight"
                  style={{ color: tempColor(display.highF) }}
                >
                  {temperature.temp(display.highF, 0)}
                </span>
                {/* Sigma belongs to the EMOS issue, so it moves to the line
                    below whenever the intraday update has replaced the high. */}
                {preLockHighF == null && typeof fc.sigma_f === "number" && (
                  <span className="tnum text-xs text-muted">±{temperature.diff(fc.sigma_f)}</span>
                )}
              </>
            ) : (
              <span className="text-3xl font-semibold leading-none text-muted">—</span>
            )}
            {season && (
              <svg
                aria-hidden="true"
                viewBox={`-2 -2 ${SEASON.width + 4} ${SEASON.height + 4}`}
                className="season-line absolute bottom-0 right-0 h-9 w-[5.5rem] max-w-[52%] text-muted"
              >
                <path d={season} pathLength={1} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {fc
              ? preLockHighF == null
                ? // "—-model EMOS" is worse than nothing, so the count drops out when missing.
                  `${shortDateUTC(fc.target_date)} · ${fc.n_models == null ? "EMOS" : `${fc.n_models}-model EMOS`}`
                : // An intraday-updated high is never labelled as the plain N-model forecast.
                  `${shortDateUTC(fc.target_date)} · intraday`
              : "no current forecast"}
          </p>
          {fc && preLockHighF != null && (
            <p className="tnum text-xs text-muted">
              {`EMOS issue ${temperature.temp(preLockHighF)}${typeof fc.sigma_f === "number" ? ` ±${temperature.diff(fc.sigma_f)}` : ""}`}
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-0.5 border-t border-separator pt-2.5 text-xs leading-snug text-muted">
          <p>
            {settled ? (
              <>
                Settled {shortDateUTC(settled.local_date)}:{" "}
                <span className="tnum font-medium text-foreground">{temperature.temp(settled.high_f)}</span>
              </>
            ) : (
              "No settlement yet"
            )}
          </p>
          {!currentStateAvailable ? (
            <p className="tnum">Current book status unavailable</p>
          ) : hasBookActivity ? (
            <>
              <p className="tnum">
                Live {liveOpen} open{liveResting > 0 ? ` · ${liveResting} resting` : ""}
              </p>
              <p className="tnum">
                Research {researchOpen} open{researchResting > 0 ? ` · ${researchResting} resting` : ""}
              </p>
            </>
          ) : (
            <p className="tnum">{scans.toLocaleString()} evaluations · 24h</p>
          )}
        </div>

        {city.has_full_blend && (
          <span className="self-start rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-[color:var(--accent-text)]">
            Flagship
          </span>
        )}
    </button>
  );
}

function EmptyNote() {
  return (
    <p className="rounded-2xl bg-surface-secondary px-4 py-8 text-center text-sm text-muted">
      City coverage is not published yet. It appears after the next pipeline run.
    </p>
  );
}

/** A failed fetch is not a pre-publication state, so it must not borrow the
    "not yet published" wording — that would read a 404/5xx/CORS outage as
    routine progress. */
function ErrorNote({ detail }: { detail?: string | null }) {
  return (
    <div
      role="alert"
      className="rounded-2xl bg-danger-soft px-4 py-8 text-center"
    >
      <p className="text-sm text-muted">Couldn't load city coverage. Reload the page to try again.</p>
      {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
    </div>
  );
}

interface CityGridProps {
  data: CitiesData | null;
  error?: string | null;
  selected: string;
  onSelect: (slug: string) => void;
  /** Flagship reconciliation, so a card never contradicts the hero dial. */
  intradayLock?: IntradayLock | null;
}

/** The city coverage grid, the primary navigator: each card is a
    button that sets the active city; the selected card is clearly marked. Cards
    lead with the next calibrated high, with settlement + book activity quiet
    underneath. */
export function CityGrid({ data, error, selected, onSelect, intradayLock = null }: CityGridProps) {
  const { operational } = usePublication();
  const currentStateAvailable = operational.state === "fresh";
  const { data: record } = useTrackRecord();
  const seasons = useMemo(() => seasonPaths(record?.days, SEASON.width, SEASON.height), [record]);
  if (!data) {
    if (error) return <ErrorNote detail={error} />;
    return (
      <div className={GRID} aria-hidden="true">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
    );
  }
  const cities = data.cities ?? [];
  if (!cities.length) return <EmptyNote />;
  return (
    <div className={GRID} role="group" aria-label="City coverage — select a city">
      <SharedElementTransition>
        {cities.map((c) => {
          const slug = c.slug ?? c.series_ticker;
          return (
            <CityCard
              key={slug}
              city={c}
              isActive={slug === selected}
              onSelect={() => onSelect(slug)}
              currentStateAvailable={currentStateAvailable}
              intradayLock={intradayLock}
              season={seasons.get(slug)}
            />
          );
        })}
      </SharedElementTransition>
    </div>
  );
}
