import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { biasWording, histogramSummary, seasonPaths, type TrackRecord } from "./trackRecord";

// Mirrors useTemperature().diff: a difference converts ×5/9 with no 32° offset.
const fDiff = (df: number) => `${Math.round(df * 10) / 10}°`;
const cDiff = (df: number) => `${Math.round(((df * 5) / 9) * 10) / 10}°`;

describe("forecast track record", () => {
  it("words bias as too cold or too warm in either unit, and a rounded zero as plain 0°", () => {
    expect(biasWording(-0.13, fDiff)).toBe("0.1° too cold");
    expect(biasWording(-0.34, cDiff)).toBe("0.2° too cold");
    expect(biasWording(0.9, cDiff)).toBe("0.5° too warm");
    expect(biasWording(0.04, fDiff)).toBe("0°");
  });

  it("describes the committed next-day histogram from its own bins", () => {
    const record = JSON.parse(
      readFileSync(resolve(process.cwd(), "public/forecast_track_record.json"), "utf8"),
    ) as TrackRecord;
    const bins = record.error_histogram["1"];
    expect(bins.reduce((sum, b) => sum + b.days, 0)).toBe(record.leads["1"].n);
    expect(histogramSummary(bins, record.leads["1"], cDiff)).toContain(
      `${record.leads["1"].within_2f_pct.toFixed(1)}% were within 1.1° of the settled high`,
    );
  });

  it("draws each city's weekly highs across the full box, and skips a city with one week", () => {
    const days = [...Array.from({ length: 14 }, (_, i) => ({ d: "", c: "chi", a: i < 7 ? 60 : 80 })), { d: "", c: "new", a: 70 }];
    const paths = seasonPaths(days, 80, 30);
    expect(paths.get("chi")).toBe("M0.0 30.0L80.0 0.0");
    expect(paths.has("new")).toBe(false);
    expect(seasonPaths(undefined, 80, 30).size).toBe(0);
  });
});
