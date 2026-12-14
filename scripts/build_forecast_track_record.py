"""Build public/forecast_track_record.json: every live forecast WeatherEdge
served, scored against the official NWS climate-report (CLI) high.

Run once against the final copy of the production weather database:

    python3 scripts/build_forecast_track_record.py <weather.db> [out.json]

Only leads 1 and 2 are scored. The live table keeps the last forecast written
for each lead, and the same-day (lead 0) row is rewritten through the target
day itself, so it has already seen the high and would flatter the record.
"""
from __future__ import annotations

import json
import sqlite3
import sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

# Local *standard* offsets: the CLI climate day is kept in standard time.
CITIES = {
    "KMIA": ("mia", "Miami", -5), "KLAX": ("lax", "Los Angeles", -8),
    "KMDW": ("chi", "Chicago", -6), "KATL": ("atl", "Atlanta", -5),
    "KNYC": ("nyc", "New York", -5), "KDFW": ("dal", "Dallas", -6),
    "KSEA": ("sea", "Seattle", -8), "KPHL": ("phl", "Philadelphia", -5),
    "KPHX": ("phx", "Phoenix", -7), "KAUS": ("aus", "Austin", -6),
    "KSFO": ("sfo", "San Francisco", -8), "KHOU": ("hou", "Houston", -6),
    "KOKC": ("okc", "Oklahoma City", -6), "KBOS": ("bos", "Boston", -5),
    "KDEN": ("den", "Denver", -7), "KLAS": ("lv", "Las Vegas", -8),
    "KMSP": ("min", "Minneapolis", -6), "KSAT": ("satx", "San Antonio", -6),
    "KMSY": ("nola", "New Orleans", -6), "KDCA": ("dc", "Washington DC", -5),
}
LEADS = (1, 2)
HIST_CLIP = 8


def summarize(errors: list[float]) -> dict:
    n = len(errors)
    within = lambda k: round(100 * sum(abs(e) <= k for e in errors) / n, 1)
    return {
        "n": n,
        "mae_f": round(sum(abs(e) for e in errors) / n, 2),
        "bias_f": round(sum(errors) / n, 2),
        "rmse_f": round((sum(e * e for e in errors) / n) ** 0.5, 2),
        "within_1f_pct": within(1),
        "within_2f_pct": within(2),
        "within_3f_pct": within(3),
    }


def build(db_path: str) -> dict:
    conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    rows = conn.execute(
        """
        SELECT f.station_id, f.target_date, f.lead_days, f.predicted_high_f,
               f.fetched_at, f.method, s.max_temperature_f
        FROM forecast_emos_daily_high f
        JOIN cli_settlements s
          ON s.station_id = f.station_id AND s.local_date = f.target_date
        WHERE f.source = 'live' AND f.lead_days IN (1, 2)
          AND s.is_final = 1 AND s.max_temperature_f IS NOT NULL
        ORDER BY f.target_date, f.station_id, f.lead_days
        """
    ).fetchall()

    days: dict[tuple[str, str], dict] = {}
    errors: dict[int, list[float]] = defaultdict(list)
    by_city: dict[str, list[float]] = defaultdict(list)
    by_month: dict[tuple[str, int], list[float]] = defaultdict(list)
    fallback = late = 0
    for station, target, lead, predicted, fetched_at, method, actual in rows:
        if station not in CITIES:
            continue
        # Guard: a scored forecast must be issued before its target day began
        # (lead 1) or before the day ahead of it (lead 2), in local standard time.
        offset = CITIES[station][2]
        issued_local = datetime.fromisoformat(fetched_at).astimezone(timezone(timedelta(hours=offset)))
        day_start = datetime.fromisoformat(target).replace(tzinfo=issued_local.tzinfo)
        if not issued_local < day_start - timedelta(days=lead - 1):
            late += 1  # two bootstrap rows on 2026-06-26/27 were written on the day itself
            continue

        err = predicted - actual
        errors[lead].append(err)
        by_month[(target[:7], lead)].append(err)
        if lead == 1:
            by_city[station].append(err)
        fallback += method == "apple_fallback"
        day = days.setdefault((target, station), {"d": target, "c": CITIES[station][0], "a": actual})
        day[f"p{lead}"] = round(predicted, 1)

    hist = {}
    for lead in LEADS:
        counts = defaultdict(int)
        for e in errors[lead]:
            counts[max(-HIST_CLIP, min(HIST_CLIP, round(e)))] += 1
        hist[str(lead)] = [{"error_f": k, "days": counts[k]} for k in range(-HIST_CLIP, HIST_CLIP + 1)]

    targets = sorted(d["d"] for d in days.values())
    return {
        "schema_version": 1,
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "period": {"first_target_date": targets[0], "last_target_date": targets[-1]},
        "truth": "NWS Climatological Report (CLI) daily maximum, final values only - the number Kalshi settles on.",
        "forecast": "Lead 1 is the last forecast issued before local midnight the night before; lead 2 the night before that. Same-day forecasts are left out because they update through the day with observed temperatures.",
        "apple_fallback_forecasts": fallback,
        "excluded_issued_too_late": late,
        "error_definition": "forecast minus settled high, in degrees F (positive = forecast too warm)",
        "leads": {str(lead): summarize(errors[lead]) for lead in LEADS},
        "histogram_clip_f": HIST_CLIP,
        "error_histogram": hist,
        "monthly": [
            {"month": month, "lead_days": lead, **summarize(errs)}
            for (month, lead), errs in sorted(by_month.items())
        ],
        "cities": sorted(
            (
                {"station_id": st, "slug": CITIES[st][0], "name": CITIES[st][1], **summarize(errs)}
                for st, errs in by_city.items()
            ),
            key=lambda c: c["mae_f"],
        ),
        "days": sorted(days.values(), key=lambda d: (d["d"], d["c"])),
    }


if __name__ == "__main__":
    out = Path(sys.argv[2] if len(sys.argv) > 2 else "public/forecast_track_record.json")
    record = build(sys.argv[1])
    # Self-check: the city table and the lead-1 headline count the same days.
    assert sum(c["n"] for c in record["cities"]) == record["leads"]["1"]["n"]
    assert sum(b["days"] for b in record["error_histogram"]["1"]) == record["leads"]["1"]["n"]
    out.write_text(json.dumps(record, separators=(",", ":")) + "\n")
    print(json.dumps({k: record[k] for k in ("period", "leads", "apple_fallback_forecasts")}, indent=1))
    print(f"{len(record['days'])} city-days, {out.stat().st_size} bytes -> {out}")
