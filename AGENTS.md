# WeatherEdge Agent Instructions

## Attribution

Keep AI co-author trailers and assistant attribution on commits that carry them.
This project documents its AI-assisted workflow openly rather than concealing it
— see `docs/ai-assisted-development.md`. Do not strip attribution from commit
metadata, contributor lists, PR text, release notes, or generated artifacts.

Treat local assistant state directories and agent lockfiles as disposable
workspace state, not project source.

## Session Memory And Opening Brief

For the first WeatherEdge task in every new assistant session:

1. Read `docs/SESSION_MEMORY.md` before diagnosing, editing, or deploying.
2. Print the document's `Session Brief` section to the user, followed by any
   immediately verifiable Git state. Label dated production facts as a snapshot,
   not as guaranteed current state.
3. Preserve the brief's distinction between one paper account and totals across
   economically separate research accounts.

Update `docs/SESSION_MEMORY.md` after every material production incident,
deployment, audit, strategy-policy change, or deliberate operational deferment.
Record what went wrong, what changed, validation evidence, safety state, and
remaining work. Never put credentials, private-key paths, public IP addresses,
security-group identifiers, account identifiers, or commands containing those
sensitive values in the tracked memory file; those remain in the gitignored
`.local` operator state. High-level access decisions and sanitized operational
outcomes belong in the tracked memory.

## Paper Capital Decision (November 7, 2026; Deployed)

Live Stability, Research V7 and M1 each use $2,000 in separate paper accounts;
never sum them. Live kept its ledger and order history with one audited
+$1,000 deposit; V7 and M1 started with fresh ledgers. V7's reference equity is
$2,000, with no reserve. Keep archived V6 and older accounts' real $1,000 history;
never restate them. The limits are in
[the deployment guide](docs/aws_deployment.md#november-7-paper-capital-decision).

## Design And Redesign Memory

The public site is the React + HeroUI Pro SPA at the repo root (`src/`,
built with bun + Vite, served from the deployment web root in production).

Required design workflow:

- Use the local skills `frontend-design`, `ui-ux-pro-max`,
  `web-design-guidelines`, and `agent-browser` for substantial UI work.
- The SPA fetches its data JSONs (`trading_signal.json`, `forecast_data.json`,
  `weather_story_data.json`, `strategy_research.json`, `cities_data.json`) at
  runtime; keep `src/lib/data.ts` / `src/lib/strategy.ts` parsing tolerant of
  missing fields.
- The site covers twenty city markets (Coverage grid fed by
  `cities_data.json`), with SFO presented as the flagship. The site never says
  "Kalshi"; say "prediction market".
- Keep the WeatherEdge visual direction: an operational meteorological
  instrument for a student quant weather project, not a marketing landing page.
- Story (`StoryView.tsx`) is the front page: what worked, what broke, the final
  roadblock and why it is hard to scale. Its figures live in `src/lib/story.ts`.
- Palette: cream paper in light, warm charcoal in dark, terracotta accent, teal
  for the market. Change tokens in `src/index.css`, not single elements.
- Type: Bricolage Grotesque for headings and large figures, Instrument Sans for
  everything else. Numbers that line up or change are tabular.
- Motion answers the pointer and shows real data: charts are read with
  `useScrub` (mouse, touch and arrow keys) into a fixed readout, and a selection
  slides with `SharedElement`. Animate only transform, opacity and a line's
  draw, never loop, keep every figure reachable without hover, and honour
  reduced motion. No maps, glass, glow, gradients or cursor effects.
- Verify desktop and real mobile layouts with browser screenshots, then verify
  behavior by driving the page and reading DOM state back.

Do not finish a frontend change with only static inspection. Run `bun run
build`, serve `dist/`, and use browser automation when the page is meant to be
viewed or interacted with.

## Runtime Data Authority

The local MacBook may contain stale ignored runtime artifacts. Treat these as
disposable unless you just regenerated them in the current task:

- `forecaster/weather.db`
- `forecaster/google_weather_cache.json`
- `forecaster/trading_signal.json`
- `forecaster/strategy_research.json`
- `forecaster/strategy_analysis_cache.json`
- `forecaster/strategy_research_evidence.private.json`
- `forecaster/cities_data.json`
- `trading/data/`

After sync and refresh, live API/cache/dashboard state is AWS-side, under the
EC2 runtime paths documented in `docs/aws_deployment.md`, and the public
dashboard is published from AWS-generated artifacts. Do not diagnose production
data problems from stale local ignored files.

Before local dashboard design verification, clear stale runtime state from the
repository root:

```bash
python3 scripts/clear_local_runtime_state.py --confirm
```

The cleanup writes explicit local placeholder JSON for the Google cache, trading
signal, and Strategy Lab research artifact saying the live data belongs on AWS
after sync. For frontend checks, build and serve the SPA:

```bash
bun run build   # or `bun run dev` for a live dev server
```
