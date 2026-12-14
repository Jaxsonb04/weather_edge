import { useResource } from "./data";

/** Forecast vs settled high, scored once over the whole run
    (`scripts/build_forecast_track_record.py`). A static committed file. */
export type Lead = "1" | "2";

export interface LeadStats {
  n: number;
  mae_f: number;
  bias_f: number;
  rmse_f?: number;
  within_1f_pct: number;
  within_2f_pct: number;
  within_3f_pct?: number;
}

export interface CityTrack extends LeadStats {
  station_id: string;
  slug: string;
  name: string;
}

export interface TrackDay {
  d: string;
  c: string;
  /** Settled high, whole °F. */
  a: number;
  p1?: number;
  p2?: number;
}

export interface TrackRecord {
  period: { first_target_date: string; last_target_date: string };
  histogram_clip_f: number;
  leads: Record<Lead, LeadStats>;
  error_histogram: Record<Lead, { error_f: number; days: number }[]>;
  cities: CityTrack[];
  days: TrackDay[];
}

export const useTrackRecord = () => useResource<TrackRecord>("forecast_track_record.json");

/** "0.1° too cold" from a signed °F bias, formatted by the caller's unit-aware
    `diff` (a difference: ×5/9, no offset). A bias that rounds to zero shows just its size ("0°"). */
export function biasWording(biasF: number, diff: (df: number) => string): string {
  const size = diff(Math.abs(biasF));
  if (/^0(\.0)?°/.test(size)) return size;
  return `${size} too ${biasF < 0 ? "cold" : "warm"}`;
}

/** Plain-language alternative for the error histogram, derived from the bins. */
export function histogramSummary(
  bins: { error_f: number; days: number }[],
  stats: LeadStats,
  diff: (df: number) => string,
): string {
  const total = bins.reduce((sum, b) => sum + b.days, 0);
  if (!total) return "Error distribution: no scored forecasts.";
  const pct = (days: number) => `${Math.round((days / total) * 100)}%`;
  const cold = bins.filter((b) => b.error_f < 0).reduce((sum, b) => sum + b.days, 0);
  const warm = bins.filter((b) => b.error_f > 0).reduce((sum, b) => sum + b.days, 0);
  const mode = bins.reduce((best, b) => (b.days > best.days ? b : best), bins[0]);
  return (
    `Bar chart of ${total.toLocaleString()} forecast misses in whole-degree bins. ` +
    `The most common miss is ${diff(mode.error_f)} (${mode.days.toLocaleString()} days). ` +
    `${pct(cold)} of forecasts were too cold, ${pct(warm)} too warm; ` +
    `${stats.within_2f_pct.toFixed(1)}% were within ${diff(2)} of the settled high.`
  );
}
