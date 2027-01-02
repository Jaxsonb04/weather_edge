/** Published figures that no JSON on this site carries. Each one comes from the
    project's own records (docs/SESSION_MEMORY.md). Temperatures are in °F; the
    page converts them. */

/** Same 7,406 day-ahead event-hours, September 17 to November 1, 2026. */
export const VS_MARKET = { marketF: 1.25, mineF: 1.5, eventHours: 7406 };

/** Same 1,742 station-days, mid-September to November 1, 2026, against the
    National Weather Service's blended station guidance (NBM). */
export const VS_NWS_BLEND = { mineF: 1.5, nwsF: 1.8, stationDays: 1742 };

/** July 2026 liquidity study, candidates approved for the Live account. The two
    counts are separate medians. */
export const LIQUIDITY = { wanted: 88, forSale: 5, limitedPct: 97.4 };

/** Orders in the final archived paper journal, all accounts, December 13, 2026. */
export const PAPER_ORDERS = 4498;

/** Backend suite for the November 20, 2026 release (#199). */
export const AUTOMATED_TESTS = 4374;

/** Same-day forecast before and after #176, replayed July to November 2026. */
export const SAME_DAY_FIX = { beforeF: 2.47, afterF: 1.1, stationHours: 41784 };
