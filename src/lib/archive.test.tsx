import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PublicationProvider, usePublication } from "./publication";
import { PublicationStatusBanner } from "../components/layout/PublicationStatusBanner";
import { PublicationLoaded } from "../test/PublicationLoaded";

// Overrides the suite-wide live mock in src/test/setup.ts with the real archive.
vi.mock("./archive", () => ({ ARCHIVED_AT: "2026-12-14T00:16:00Z" }));

const published = "2026-12-14T00:12:07Z";
const manifest = {
  schema_version: 1,
  snapshot_id: "4b2367886c39c702359cc83c",
  published_at: published,
  artifacts: {
    "trading_signal.json": { generated_at: published, sha256: "signal-hash", status: "ready" },
    "cities_data.json": { generated_at: published, sha256: "cities-hash", status: "ready" },
    "strategy_research.json": { generated_at: "2026-12-14T00:10:38Z", sha256: "strategy-hash", status: "preserved" },
  },
};

function Probe() {
  const { operationalPipeline, strategy } = usePublication();
  return <p>{`${operationalPipeline.state} ${strategy.state}`}</p>;
}

describe("archived site", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => manifest } as Response);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    fetchMock.mockReset();
  });

  it("keeps the final publish fresh months later, reads the manifest once, and shows the ended notice", async () => {
    vi.setSystemTime(new Date("2027-03-01T12:00:00Z"));
    render(
      <PublicationProvider>
        <PublicationLoaded artifacts={["trading_signal.json", "cities_data.json", "strategy_research.json"]} />
        <PublicationStatusBanner />
        <Probe />
      </PublicationProvider>,
    );
    await act(async () => vi.advanceTimersByTimeAsync(0));
    await act(async () => vi.advanceTimersByTimeAsync(10 * 60_000));

    expect(screen.getByText("fresh fresh")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("note")).toHaveTextContent("Final snapshot, December 13, 2026.");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
