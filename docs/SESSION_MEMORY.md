# WeatherEdge Session Memory

Last updated: 2027-01-01 (final site redesigned as a story and republished; still a frozen snapshot, AWS stays deleted)

**Production no longer exists.** There is nothing to revalidate on AWS. The
only copy of the production data is `.local/final-archive-20261213/`.

Last complete production verification: 2026-12-14 00:14 UTC, just before shutdown (13 timers enabled, no failed units, backend `f7daba021` clean, public manifest 00:12:07 UTC)

Last public artifact inspection: 2026-11-07 evening (guarded release verified the installed app, Pages deployment and public file hashes at Pages commit `e2e94a357`)

Last public app verification: 2026-11-07 (see the November 7 release snapshot below)

This is the rolling cross-session handoff. Recheck AWS before making a current
operational claim; all production observations below are dated snapshots.

## Session Brief

- **January 1, 2027: the final site now tells the story (#206, `7df289cb4`;
  published as gh-pages `9cd975059`, owner authorized both in chat).**
  - **What changed:** a Story front page (achievements, the four biggest
    problems, the final roadblock, why it is hard to scale, lessons), a warm
    cream and charcoal palette, Bricolage Grotesque and Instrument Sans, and
    charts read by pointer, touch or keys. Overview, Methodology and the Strategy
    Lab keep every feature. App files only: the final runtime JSON is unchanged.
  - **Owner's taste:** rejected a bright sky-blue version with an animated map.
    Keep the original style, warm and soft; motion answers the pointer.
  - **Where the Story's model figures come from:** the November 12 examination of
    1,688 resolved lots (June 10 to October 27): the model gave its trades 90.1%,
    79.8% won, average cost 78.7%. The other figures are in this file or in
    `src/lib/story.ts`.
  - **Front-page budget:** CI caps the first download at 300 KiB of JavaScript.
    The season chart is plain SVG and the stat tiles use HeroUI's KPI classes,
    because Recharts alone pushed the page to 361 KiB; it is now 248 KiB.
  - **Republishing:** build, then replace only `assets/`, `.vite/`, `index.html`
    and `favicon.svg` on `gh-pages`. `public/` lacks some final JSON.
  - **Open:** the link-preview image still shows the old look. Safari, a real
    phone and a screen reader were not tested.

- **December 13: WeatherEdge wrapped up (owner request in chat). AWS is gone;
  the site is a frozen final snapshot with a forecast-vs-settled track record.**
  - **Data saved first:** at 00:16 UTC Dec 14 all 13 timers were disabled
    (list kept on the host, now deleted) and no unit was running; the paper
    DB's WAL was empty. Streamed to `.local/final-archive-20261213/` with
    SHA-256 taken on the host as it read and re-checked on the Mac: all three
    match (`SHA256SUMS`). `paper_trading.db` 49.5 GB (3.3 GB zst; quick_check
    ok, 4,498 orders, 12 accounts), `weather.db` 1.9 GB (quick_check ok),
    `data-and-json.tar` (host `trading/data/` minus the DB, plus the final
    published JSON). Back this folder up off the laptop: it is the only copy.
  - **AWS (owner chose "delete everything"):** stopped the Spot host in the
    console, then cancelled the persistent Spot request (with terminate),
    terminated the old t4g.medium (its 64 GiB disk went with it), deleted the
    80 GiB root disk (it was set to survive termination), released the
    Elastic IP, emptied the backup bucket (3,659 objects, 206.9 GB) and
    deleted it. Global View showed nothing billable elsewhere (no snapshots,
    AMIs, NAT, RDS). December bill to date was $11.47 (EC2 $7.71, S3 $2.25,
    public IPv4 $1.50); charges stop after the December bill. IAM role, key
    pair and default VPC/security groups remain (free).
  - **GitHub:** the `Publication freshness` workflow is disabled (it would
    file stale-site issues forever). Re-enable with
    `gh workflow enable "Publication freshness"`.
  - **Final paper results** (final publish, each account separate, never
    summed): Live Stability $2,005.46 (+$5.46; 249 closed, 195 W / 53 L);
    V7 research target $1,978.50 (−$21.50; 31 closed, 15 / 16); M1 trial
    $1,936.92 realized (−$63.08) with 28 positions ($183.65 at cost) still
    open at shutdown that will never settle in the books. Archived: v1
    +$53.46, v3 +$5.44, v4 +$42.37, v5 −$4.65, v6 −$104.88, motion −$0.08,
    legacy live −$41.62, legacy research −$20.22.
  - **Forecast track record** (`scripts/build_forecast_track_record.py` →
    `public/forecast_track_record.json`, shown as "Forecast vs settled" on
    Overview): live `forecast_emos_daily_high` rows vs final NWS CLI highs,
    Jun 28 – Dec 12. Next-day (last issue before local midnight) n=2,482,
    MAE 1.48°F, bias −0.13, 73.1% within 2°F; two-day n=2,462, MAE 1.76°F,
    66.0% within 2°F. Same-day rows are excluded: they are rewritten through
    the target day. Two June 26–27 bootstrap rows written on the day itself
    are dropped by a guard. Nov–Dec next-day bias ran −0.5 to −0.7°F (cold),
    after the Nov 9 Apple weighting.
  - **Site:** `ARCHIVED_AT` in `src/lib/archive.ts` freezes the site clock at
    00:16 UTC Dec 14, shows one "WeatherEdge has ended" notice, stops manifest
    polling and moves live copy to past tense. Published straight to
    `gh-pages` from the Mac (the host used to do it): new app build plus the
    unchanged final runtime JSON. Verified: gh-pages `8133d5656`, "Deploy GitHub Pages" run succeeded, live hashes of index.html, forecast_track_record.json, publication_manifest.json, strategy_research.json and trading_signal.json match the pushed tree, and the live page shows the notice and the "Forecast vs settled" section with no console errors.

- **November 19–20: Open-Meteo outage continued; Apple fallback and a
  per-city watchdog shipped as #199 (`f7daba021`), deployed 03:20 UTC Nov 20
  (owner authorized both in chat).**
  - **Outage:** the US server failed again from about 19:40 PST Nov 18; runs
    served 33–51 of 60 all day Nov 19. At deploy, KMIA's EMOS was 7.2 h old.
  - **Owner choice:** asked about Apple instead of pinning the EU server, the
    owner picked "Build Apple fallback" over the `/etc/hosts` pin and waiting.
  - **#199:** with fewer than `MIN_MODELS` from Open-Meteo, a next-day or later
    target serves Apple's high (`method=apple_fallback`, sigma 3.0°F,
    `n_models=1`), but only once that target's EMOS row is 1 h old. No live
    vintage is recorded. The scan's single-source gate refuses entries on it.
    Same-day targets never use Apple. The freshness watchdog now checks the
    stalest station's newest non-fallback live row and names it; stations
    silent 7 days count as retired. Sigma = Apple-alone RMSE Nov 9–18 (2.80
    lead 1, 3.05 lead 2; Apple ran 1.5–1.8°F cold, read from production
    vintages as `predicted + apple_adjustment_f` on uncapped nudges).
  - **Review (`/code-review` on #199):** fixed "fallback hides stale EMOS from
    the watchdog" and "one blip replaces a fresh EMOS row". Declined: site
    label (`forecast.py` appends "(live NWP ensemble)", and CityGrid says
    "EMOS issue" for fallback rows), retry/alt host, duplicate log line. CI
    green; full suite 4374 passed.
  - **Deploy:** attempt 1 refused itself (clone on detached HEAD; nothing ran).
    Attempt 2 lost the host to a clean AWS poweroff at 16:51 PST mid-snapshot
    (5th Spot stop since Nov 16). Pre-transfer recovery restored 13 timers and
    released maintenance; it left an unhashed 19.9 GB snapshot, removed by
    hand (same rule as the 6 h reclaim; no process, no marker). Attempt 3
    exit 1 only at the final health check: verified S3 backup
    `paper_trading-20261120T005409Z` (integrity and foreign keys), build
    record `f7daba021` clean, 13 timers, publish snapshot matched.
    `FRESHNESS_MUTE_UNTIL` deleted after.
  - **Live check 03:21 UTC:** the refresh served 51/60; 9 cities (mia to phx)
    got `apple_fallback` for leads 1–2, and their lead 0 stayed EMOS-stale.
    Freshness and scheduler health fail with "KMIA last served 7.2h ago". That
    is the intended signal until Open-Meteo's US server serves again.
  - **Still open:** Open-Meteo US outage (EU pin remains the instant fix if
    the owner wants it); Spot stops interrupt long deploys (backup about 1.5
    h); the deploy wrapper needs the clone on `main`, not a detached SHA.

- **November 18–19 incident: Open-Meteo's US server flapped; 5 cities'
  forecasts went about 5 h stale; restored 03:14 UTC Nov 19 by one manual
  refresh. No code or config changed.**
  - **Symptom:** `sfo-forecaster-refresh` exited 1 on every run from 22:43
    UTC Nov 18, serving 24–45 of 60 targets. The cities first in the fetch
    order lost each run: KMIA, KLAX, KMDW, KATL, KNYC last served 22:11 UTC;
    KDFW–KAUS 01:12 UTC. Each failed city took exactly the #197 10 s cap.
  - **Cause (external):** `api.open-meteo.com` resolves in the US to one OVH
    address that stopped completing TCP/TLS (curl timeouts from host and Mac;
    ping fine). Their EU server (GeoDNS answer for European subnets) answered
    in 0.7 s throughout. Host reboots at 15:42 and 15:59 PST Nov 18 (Spot
    stop/starts) recovered by themselves and are unrelated.
  - **Fix:** at 03:13 UTC the US server answered again (0.08 s); one manual
    start of the unit served 60/60 and exited 0. Every station's newest live
    row 03:14 UTC; 0 failed units; 13 timers. Everything else (scan, settle,
    monitor, publish, health) stayed green throughout.
  - **Watchdog gap (fixed by #199, see above):** the freshness check used the
    newest `fetched_at` over all stations, so it stayed OK while 5 cities
    were 5 h stale.
  - **If it recurs:** test `--resolve api.open-meteo.com:443:<EU address>`;
    pinning that address in the host's `/etc/hosts` is a reversible stopgap
    that needs the owner's OK and must be removed after.

- **November 16–18 incident: live forecast stale about 6.6 h; root fix #197
  deployed 13:15 UTC Nov 18.**
  - **Reported as:** "the pc restart paused weather edge". Nothing runs on the
    Mac: the research LaunchAgent is still disabled by the Oct 15 owner choice
    and there are no scheduled tasks. The Mac restart did not touch AWS.
  - **AWS:** the host rebooted at 00:06 and 01:14 PST Nov 16 (Spot-style
    stop/starts) and came back by itself: 13 enabled timers active, scans,
    settle, monitor and publish ran. Placement switches unchanged (Live 0, V7
    target 0, M1 1, plus `PAPER_PLACE_RESEARCH_MOTION=1`, which the deployed
    code does not read).
  - **What stopped:** `sfo-forecaster-refresh` failed on most runs from 02:00
    PST Nov 16 and on every run after the 13:10 PST (21:10 UTC) success. Each
    failure was the Nov 14 Open-Meteo stall: CLI step done, 300 s of silence,
    exit 1. The host still runs `_HTTP_TIMEOUT = 45.0`, so #197
    (`28f24bcef`) was never deployed. Note: the host journal is in PST.
  - **Done 03:48 UTC Nov 17:** started the unit once by hand (same job as the
    timer). It served 60/60 targets for 20 cities and exited 0; newest live
    EMOS `fetched_at` 03:48:28 UTC. Open-Meteo answered in 0.08 s from host
    and Mac at that time.
  - **Deploy of #197 authorized by the owner, then blocked (nothing run):**
    the paper DB is 26.6 GiB with 0 free pages and the disk has 18 GB free;
    the same-volume backup gate needs DB + 1 GiB. Offhost mode is not set up
    (`.local/offhost-backup/` empty, needs fresh cost/egress evidence). The
    nightly prune still logs `SFO_PRUNE_MODE=archive-only`, so nothing is
    deleted and the DB grows about 0.7 GB/day (22 GB Nov 9): the disk fills
    in roughly 3–4 weeks regardless. Options put to the owner: grow the EBS
    volume, or delete archived rows plus `compact_paper_db.sh`, then deploy.
    Until #197 is deployed the refresh can stall again.
  - **Disk grown (owner chose it), 05:41 UTC Nov 18:** root volume
    `weatheredge-spot-root` modified 60 → 80 GiB gp3 in the console (IOPS
    and throughput unchanged; about +$1.60/month), then `growpart` +
    `resize2fs` online: `/` is 77G with 36G free. The old server's 64 GiB
    volume was not touched. `/etc/weatheredge.env.pre-28f24bcef` backup made.
  - **Deployed `28f24bcef` (#197), 10:50–13:15 UTC Nov 18,** guarded
    `sync_to_box.sh` from a clean clone, exit 0. Verified off-host backup
    `paper_trading-20261118T105113Z` (S3 round trip, integrity and foreign
    keys); the local snapshot was removed after, 36G still free. All 13 timers
    restored, watchdog last. Checked after: build record clean, no failed
    units, first refresh served 60/60 and exited 0, new freshness check `OK:
    live EMOS forecast fresh`, publish 13:14:59 UTC, gh-pages commit names the
    SHA. `FRESHNESS_MUTE_UNTIL` deleted.
  - **Benign deploy warning:** the dead-man's cron tick saw the maintenance
    marker released at 13:15:01 and stood down (removes its own script), so
    the deploy's final beat/disarm logged `deploy_deadman.sh: command not
    found`. `last-action` says `outcome=stood-down`; no dead-man left on the
    box. Its "deploy is revoked" note is the stand-down's standard text.
  - **Still open:** Google Weather client-error breaker is open (12 HTTP 4xx
    today: key, entitlement or billing on the Google Cloud side). Prune is
    still `archive-only`, so the DB keeps growing about 0.7 GB/day.
  - **Dead-man gap (not fixed):** `deploy_deadman.sh` `probe_pre_transfer_tree`
    scans `forecaster/.venv`; 2,221 package files written one minute after
    the Nov 9 `build_info.json` make it answer `mixed`, so a lost deploy host
    in `pre-transfer` would stay dark instead of auto-restoring. Fix: exclude
    `.venv` from both `find`s.

- **November 14 strategy-policy change (owner authorized in chat): Live and V7
  paper entries paused; M1 unchanged.**
  - **Why:** the Nov 12 examination found model-vs-market entries lose about
    8% of stake. This is the first of its owner decisions to be applied.
  - **Change, 04:41:06 UTC:** in the production settings file,
    `PAPER_PLACE_LIVE` and `PAPER_PLACE_RESEARCH_TARGET` went from 1 to 0.
    `PAPER_PLACE_RESEARCH_M1` stays 1. No code, deploy or restart; the scan
    reads the file on each run. A root-only backup sits beside the file with
    the suffix `.bak-20261114T044106Z`. To undo, set both back to 1.
  - **Verified 04:45 and 04:50 UTC scans:** both logged the Live and the
    research-target "shadow mode" lines, M1 logged "placing" for 20 cities,
    exit 0, both success stamps written. No order was created after the
    change. Scheduler health, freshness and the monitor exited 0; 13 timers.
    The scan unit has no drop-in or `Environment=` override.
  - **Open at the switch:** Live had none. V7 had two filled positions and no
    resting quote, so nothing could fill late. The monitor and settle jobs do
    not read these switches and still manage them. M1 had 24 open.
  - **Reviewed first:** five read-only reviewers tried to refute the plan
    against the code and each finding was rechecked; no blocker. Known side
    effects, none fixed:
    - The site still says "Scanning" and "Entry scanner active" for Live and
      V7 (`AccountCards.tsx`, `status_alerts.py`); nothing publishes the
      switch state.
    - Live shadow rows are journaled `approved=1` without the entry gate or
      the daily-loss pause, so analytics that filter on approved count them.
      V7 shadow rows say "research order admission disabled".
    - With Live off, a failed Kalshi listing lookup makes the Live journal
      use clock-derived target dates instead of skipping.
    - Live's loss breaker looks back 21 days, so a long pause lets old
      results age out before any resume.
    - A rebuilt host installs the example settings with every placement
      switch at 0, which would also stop M1.
  - **Not done:** `STRATEGY_BEHAVIOR_VERSION` was not rotated (no code
    changed). Nothing on the site says the accounts are paused.
  - **Forecast refresh outage, diagnosed 05:50 UTC Nov 14 (not fixed):**
    `sfo-forecaster-refresh` exited 1 on most runs from about 00:00 UTC Nov 13
    and on every run from 22:00 UTC Nov 13. Every city's live EMOS forecast
    was last served at 21:11 UTC Nov 13, so the forecast was about 8.6 h old
    at 05:48 UTC.
    - **Cause:** Open-Meteo's forecast API intermittently stalls connections.
      The all-city EMOS step (`emos_forecast.py --serve-rolling`, run as a
      subprocess of `google_weather_cache.py --cities sfo`) makes one request
      per city, 20 in a row, each with a 45 s timeout
      (`fetch_live_model_forecasts_multi`, `nwp_archive._HTTP_TIMEOUT`). One
      stall uses up the 300 s subprocess cap
      (`google_multicity_refresh._BASELINE_SUBPROCESS_TIMEOUT_SECONDS`), the
      step is killed, and the unit exits 1. In 72 h, 31 runs took exactly
      300 s against 6–20 s normally.
    - **Evidence:** the 05:41 UTC run was caught live, single-threaded and in
      `ppoll` on an open HTTPS connection to `api.open-meteo.com` with a 45 s
      timeout. At 05:43 UTC curl could not connect from the host or from the
      Mac; from 05:46 every request answered in about 0.08 s, including the
      production Python call. The 05:45 run had already failed.
    - **Why nothing showed it:** the killed subprocess loses its buffered
      output and `run_cli` never prints the error type, so the log shows only
      the unrelated Google 4xx breaker line. The freshness watchdog checks
      `weather.db`'s file mtime, which the hourly NWS writes keep fresh, not
      the age of the served forecast.
    - **Fix proposed, not made:** a 10 s per-city timeout, `-u` on the
      subprocess plus printing the error type, and a freshness check on the
      newest live EMOS `fetched_at`. Ships through a PR plus a backend deploy.

- **November 12 core examination (material audit; nothing changed in code or
  on production; every decision below waits for the owner):**
  - **Asked:** why the forecast feels inaccurate and paper money is lost; raise
    accuracy by any means; make trading profitable with a steady and a
    high-risk profile.
  - **Method:** pass 1, seven read-only agents (forecast code, forecast
    accuracy, trading code, P&L forensics, three web researchers). Pass 2, four
    pre-registered back-tests, each re-run by an independent reviewer; all four
    came back CONFIRMED. Data: the Nov 1 journal copy and Nov 7 weather copy
    under `.local/`, plus public exchange history (hourly candles for all
    70,072 settled daily-high markets, 2022-04-27 to 2026-11-10). Evidence,
    scripts and both raw workflow results are in `.local/core-exam-20261112/`.
  - **Root cause of the trading result:** the market price is a better forecast
    than the model, and the model adds nothing to it. Day-ahead MAE is 1.25°F
    for the market-implied mean against 1.50°F served. Walk-forward pool weight
    on the model is 0.00–0.03 in every bucket from 42 to 15 hours before
    settlement, also for every upgraded model tested. Buying every leg with
    model edge ≥2c/5c/10c lost 8.0%/8.4%/7.4% of stake. 1,688 resolved lots
    net +$41.85, CI [−$315, +$428].
  - **Listing hour:** the model has information only in a market's first
    minutes, on a 9c-wide near-empty book. Taker rules at 0/2/4/6/8c returned
    −1.7% / −9.0% / −13.9% / −8.8% / 0.0%; resting bids lost about 10% with
    adverse selection. Do not build a listing-hour strategy.
  - **Only positive signal (M1 family):** over 4.5 years the rule nets −0.5%
    [−1.9, +0.9]. It is positive only in 2026, after spreads fell to about 1c:
    +4.6% [+1.7, +7.4], YES legs on mid-priced brackets. It is fading: since
    July 1 it is +1.8% at the quoted ask and −0.5% with a one-hour fill delay;
    1c of slippage removes about half. Forward estimates on $2,000: steady
    ($10 flat, ≤$20 per city-event, ≤$100 per date) $0–90 a month; high-risk
    (same entries, quarter-Kelly on half the edge, ≤$90 per leg, ≤$300 per
    date) $0–230 a month with a 13–24% chance of being down $500 within 90
    days. Telling it from zero needs 400+ trading dates. Cheap YES (≤10c) loses
    41–55% in every year; fading longshots and 90–99c favourites net about
    zero as taker trades.
  - **Forecast findings:**
    - Next-day MAE as issued is 1.43–1.49°F with no bias; it beats NBM station
      guidance (1.80°F).
    - Pooling the market-implied mean into the *published* forecast cuts MAE by
      0.13 / 0.23 / 0.25°F at 09h / 15h / 21h the day before and 0.32 / 0.43 /
      0.27°F at 09h / 12h / 15h on the day. It cannot be a trading input.
    - Evening carry-over of that day's error: −0.055°F [−0.068, −0.043] at lead
      1 for issues after about 17–20h local.
    - Not worth shipping: ridge weights (gain was all March; worse at lead 2
      and on real autumn vintages), online aggregation, NBM bulletins, extra
      models. Student-t(6) is a small log-loss gain.
  - **Apple nudge, production read-only query 12:50 UTC:** on settled targets
    since Nov 9 the nudge averaged −0.62°F. Lead 1 (n=40): bias −0.33 → −0.96,
    MAE 1.46 → 1.69. Lead 2 (n=20): bias −0.04 → −0.66, MAE 1.49 → 1.75. Two
    target dates only. Likely cause: `forecaster/apple_weatherkit.py`
    `live_highs` serves the max of Apple's hourly values, not its daily high.
  - **Open-Meteo:** its pages list HRRR and ICON Global/EU/D2 as discontinued
    2026-11-30. `icon_seamless` carries no notice. Check its rows on Dec 1; the
    forecast serves with 6 of 8 models.
  - **Safety state:** paper only. No repo file other than this one was edited,
    nothing was committed or deployed, and production was read once.
  - **Remaining (owner decisions):** switch Apple off or wait the three weeks
    set on Nov 9; stop model-vs-market entries in Live and V7; keep M1 as the
    steady profile and decide whether V7 becomes the high-risk M1 sizing;
    publish the market-pooled forecast; add evening carry-over. Trading or
    forecast changes rotate `STRATEGY_BEHAVIOR_VERSION`.

- **November 10–11 incident (resolved Nov 11 03:33 UTC by the owner fixing
  GitHub billing): public site frozen by a GitHub billing lock, the second in
  four days.**
  - **Recovery verified 04:01 UTC Nov 11:** Pages deploys succeed from 03:33
    UTC, the public manifest was 9 minutes old, a manual freshness run exited
    0, scheduler health logged "scheduler and publication health verified", 0
    failed units, 13 timers. The live page showed Nov 10 intraday highs and Nov
    9 settlements with no console errors.
  - **Symptom:** the public manifest stayed at 08:02 UTC Nov 10.
    `sfo-forecast-freshness` failed every run ("publication manifest is
    stale") and `sfo-scheduler-health` failed with "public propagation did not
    converge". No alert reached the owner because alerts have no destination.
  - **Cause:** every "Deploy GitHub Pages" job from 08:12 UTC Nov 10 to 03:24
    UTC Nov 11 carried GitHub's annotation "The job was not started because
    your account is locked due to a billing issue" and ran no steps. The host
    stayed healthy and kept pushing `gh-pages` about every 10 minutes. The Nov
    6 lock had the same cause (Pages failures 09:12 UTC Nov 6 to 01:23 UTC
    Nov 7).
  - **Not WeatherEdge usage:** the billing API shows the free plan, every
    Actions line at net $0 (public repo) and no Copilot premium requests.
  - **What GitHub showed (read in the owner's signed-in browser, Nov 11):**
    the Licensing page said "This account is disabled because we have not been
    able to charge it for another month" and asked for a payment method update.
    Security log: Nov 6 01:03 PST `billing.lock` by GitHub System (the academic
    coupon had expired and no payment method was on file, per GitHub's email);
    Nov 6 17:24 PST card added and `billing.unlock`; Nov 9 23:57 PST
    `billing.lock` again, raised in the owner's own session. Payment history
    was empty, all five $0 budgets showed "Usage blocked", and no GitHub email
    had arrived since Nov 8. The owner fixed billing; the exact failed charge
    was never seen, so the lock could recur.
  - **Host check, 03:00 UTC Nov 11:** 13 timers; the freshness unit was failed
    and scheduler health had failed 57 times in 24 h; 288 of 288 scans OK in 24 h, disk 60%. Four Spot stop/starts since
    Nov 9 (about a minute each) recovered on their own.
  - **If it recurs:** nothing to run on the host after the unlock. The next
    push triggers the Pages workflow within 10 minutes.
  - **Minor, not fixed:** `sfo-forecaster-refresh` exited 1 twice in 8 days
    (Nov 8 17:11 and Nov 10 05:11 PST) with 45 and 48 of 60 targets served;
    the next run served 60 both times.

- **November 9 Apple WeatherKit release (owner authorized in chat):**
  - **Decision:** Google has returned 403 since Sept 2 and Apple had zero weight,
    so neither was ever tested. Jaxson chose a fixed Apple weight with scoring,
    then raised it to 50%. This is a personal, non-commercial paper project, and
    he accepts the license gray area (storing the per-forecast nudge). Details
    are in `docs/APPLE-WEATHERKIT.md` "Current State".
  - **Rule:** next-day and later targets move 50% toward Apple's station-day
    high, capped at 3.5°F. Apple is ignored at a 7°F or larger gap. Same-day
    targets and sigma are unchanged. Apple is fetched in memory, with a 5 s
    timeout per city and a 60 s budget per run. Each live vintage records
    `apple_adjustment_f` and `apple_action`; raw Apple highs are never stored.
  - **Shipped:** PR #193 (`db34b8a80`). GPT reviewed the design, the diff and
    the final version. ChatGPT approved in round 3, CI passed, and the full suite
    passed (4369). `STRATEGY_BEHAVIOR_VERSION` was rotated to
    `behavior-v6-apple-forecast-2026-11-09` with owner approval, which restarts
    Live's 30-day readiness clock. M1's fingerprint does not depend on it.
  - **Deployed:** `sync_to_box.sh` from a clean clone of `db34b8a80` exited 0.
    The backup and S3 copy of the 22 GB paper database took about two hours.
    This deploy also installed the Nov 7 Python bumps.
  - **Verified 19:55 UTC:**
    - Build record `db34b8a80`, not dirty. 13 timers, no failed units, no
      maintenance marker, disk at 58%.
    - The first refresh logged `served=60 ... apple_cities=20`.
    - All 40 next-day and two-day vintages say `applied` (mean −0.63°F, range
      −1.71 to +0.75). The 20 same-day vintages carry no Apple fields.
    - The public manifest was 2 minutes old, and the `gh-pages` commit names
      source `db34b8a80`. Scan, monitor, publish, Strategy refresh, freshness
      and scheduler health all exited 0, with no scan errors.
  - **Regression (deferred, owner decision):** the historical Strategy Lab
    rescore hit its 1800 s limit during the deploy, using only 2.5 min of CPU,
    so it was starved for disk I/O. Nov 7 runs took 11–20 min. The deploy
    continued as designed, and the public `strategy_research.json` now marks
    replay, scorecards and shadow analysis `analysis_deferred`. Before the
    deploy it showed the Nov 7 analysis. The verified copy was removed as
    designed. A rerun needs a fresh 22 GB copy with producers paused (25 GB is
    free), so it is effectively another deploy, possibly with a higher
    `SFO_STRATEGY_FULL_ANALYSIS_TIMEOUT_SECONDS`. Paper trading is unaffected.
  - **Remaining:** read `python emos_forecast.py --apple-score` after about 3
    weeks of settled days. If "with Apple" MAE isn't clearly below "without",
    set `ENABLE_APPLE_WEATHER=0`.

- **November 7 evening web release (owner authorized in chat):**
  - **Shipped:** PR #191 (`d24005332`) replaces the pill-group top nav with plain
    text links and a static 2px line on the header's bottom border under the
    current route. The sliding indicator code and `.nav-indicator` CSS are gone.
    At 768–1023px the search pill becomes the icon button and Source loses its
    label, which fixes a wrapped "Strategy Lab". ChatGPT approved in round 1 and
    CI passed.
  - **Design decision:** Jaxson rejected a glass, glow and gradient restyle as "AI
    slop". The site's direction is minimal and clean, with one design idea and no
    effects. The rejected patch is not kept in the repo.
  - **Deployed:** web at `d24005332` via the guarded `deploy_web_app.sh` from a
    clean checkout of that SHA. It printed "Public app and runtime JSON hashes
    verified at Pages commit `e2e94a357`" and exited 0. The live bundle changed
    from `index-CxHV2rxz.js` to `index-XFvsppka.js`. This also published the
    previously pending #179, the °F/°C toggle (#183), the dependency refreshes
    (#182, #190) and #184's site-file hygiene. The backend was not touched.
  - **Verified live:**
    - Real Chrome 155: desktop, plus 1024, 768 and 390px frames. The line sits on
      the border, there's no overflow and no console errors.
    - iOS Simulator Safari: the live site on iPhone 16, and the new nav and route
      switch on iPad Pro 11 (local build).
    - Firefox was not tested: it isn't installed and the owner declined downloads.

- **November 7 repository audit and cleanup (after the release):**
  - **Security:** Claude led and GPT gave independent second opinions. No
    exploitable code issue, and no secret in the tree, the full history or
    `gh-pages`. The dependency advisories (25 in the bun tree, including a
    critical DOMPurify one, 14 for PyJWT, and certifi's revoked CA) were
    build-time, test-time or unreachable code paths, and all are cleared by the
    dependency refresh.
  - **Pull requests:** one consolidated dependency refresh replaced Dependabot
    PRs #148 to #152, #160 and #161. Held: `@heroui-pro/react` beta.7 (licensed),
    `@iconify-json/solar` 1.2.5 (1.2.14 turns the used icons into aliases and the
    icon generator fails), and every major. Fork PR #180 (°F/°C toggle by
    fluid-design-io) was finished on a same-repo branch, because fork CI cannot
    read `HEROUI_KEY`: the market panel converts, Fahrenheit brackets are marked
    in °C mode, and rounding is fixed.
  - **GitHub settings:** the description says 20 cities, the empty wiki is off,
    merges are squash-only, "update branch" is on, CodeQL default setup is on and
    `SECURITY.md` points to private vulnerability reporting. Non-provider secret
    patterns could not be enabled on this plan.
  - **Recovered work:** this release record and the installers' dpkg-lock wait
    had been left uncommitted in a worktree; both ship with the audit. Every
    other leftover worktree, branch and stash was superseded or abandoned and was
    removed after its patch was archived in `.local/cleanup-20261107/`.
  - **Not shipped, owner go needed (retention and settlement paths):** the
    archived `stash-0.patch` adds a run-time budget to the nightly bounded-delete
    prune (`--max-run-seconds`, `SFO_PRUNE_MAX_RUN_SECONDS`, default 2400 s) and
    applies cleanly to main. `stash-1.patch` is partial September hardening of
    the exchange-settlement check and needs a hand-port.
  - **Pending publication:** the web changes (#179, the °C toggle) were
    published in the evening web release above. The Nov 9 backend deploy
    installed the Python bumps (certifi, cryptography, numpy, PyJWT, setuptools,
    pandas 3.1.1, python-dateutil 4.0.0; the full suite matched on
    the old and new lock). Dependabot ignores, with reasons in
    `.github/dependabot.yml`: `@heroui-pro/react` (licensed), `@types/node`
    majors (match Node 24), jsdom majors (needs Node 22.22+ or 24.15+; the Mac
    has 23.2) and tailwind-variants majors (HeroUI pins 3.3.1).
- **November 7 release snapshot (read first):**
  - **Deployed:** backend at `c14d1a10c` (PRs #163 to #178) and web at
    `372212b33`; #178 changed no site code. Live, V7 and
    M1 each hold $2,000 in separate paper accounts, never summed. Live took one
    audited `CAPITAL_DEPOSIT` of +$1,000, and its high water stayed $2,070.26.
    V6 and eight older accounts are archived. Paper only: there is no real-money
    path, and `live_execution.py` ends in "not implemented".
  - **Behavior:** `STRATEGY_BEHAVIOR_VERSION` is
    `behavior-v5-audit-admission-2026-11-07`. It was not rotated for the #176
    forecast fix because Live economics did not change. The M1 fingerprint must
    stay `f0258953ff7eb55a1e9318b4`.
  - **Seven deploy attempts:** r1 failed after install and account cutover on
    macOS rsync `--chmod=F600`. r2 was refused by a stale lease. r3 failed at seed
    publish because the daily report had the EMOS point but not its distribution.
    PR #173 fixed both. r4 (`ba1512624`), r5 (`6ad154012`, 09:10 to about
    10:47 UTC) and r6 (`372212b33`, 12:00 to 13:31 UTC) succeeded.
  - **r7 failed, then recovered by hand:** r7 (`c14d1a10c`, started 13:58 UTC) lost
    `apt-get install` to the dpkg lock at 15:12: `apt-daily` ran unattended-upgrade
    at that moment. The source had landed, but the dead-man stayed in `mixed`, which
    never re-enables timers. All 223 deployed files matched `main` by SHA-256 and the
    diff from r6 was one line of `build.py` plus a test, so venv and units needed no
    reinstall. The runbook's by-hand path restored 13 timers, released the marker and
    cleared the dead-man at 15:14:53. Scans were dark for about 76 minutes. The local
    snapshot was removed after its S3 size and SHA matched. The installers now wait
    up to 600 s for the lock. Normal timers covered the seed publish, but the analysis
    cache is bound to the source SHA, so the site warned `analysis-stale` until the
    cache was rebuilt by hand from the S3 snapshot with the two disk watchdogs paused.
  - **Pre-migration database image:** r1's local snapshot was removed after its
    S3 size and SHA were verified, so
    `database-snapshots/paper_trading-20261107T023410Z.sqlite3` is the only
    pre-migration image. It and the later snapshots `...035511Z.sqlite3` and
    `...055512Z.sqlite3` expire 35 days after creation, about December 12.
  - **Same-day forecast bug, fixed in #176:** `_intraday_weight` blended the high
    so far into the published high all morning, pulling it 2 to 4F cold. For
    non-SFO cities there was never a remaining-heat anchor, and SFO lost its own
    when Google stopped. Backtest over 41,784 station-hours, July to November:
    MAE 2.47F before, 1.10F after, bias -2.17F to +0.02F. It reached public
    `cities_data.json`, SFO `trading_signal.json`, journals, V7 SFO exits through
    the ensemble and a narrow V7 SFO stale-quote pull. Live, V7 and M1 entries,
    non-SFO exits and heartbeat reads were not affected. Not scored on P&L. Rerun
    `.local/verify-20261107/intraday/` for the five new cities in 2 to 3 weeks.
  - **Nightly dataset job:** IEM rate-limited the unpaced 20-station backfill
    (HTTP 429). PR #174 paces requests 3 s apart with 30 s and 120 s retries.
  - **Failure visibility, PR #176:** failed scans now publish a critical
    `paper-scan-stale` alert, overdue M1 replay publishes `m1-reconcile-overdue`
    and fails scheduler health, and the external watchdog reads Strategy Lab as
    well as the manifest.
  - **Lot 3687:** restated after cutover, high 72 to 71, P&L -$2.38 to +$0.62.
    Only the archived V6 ledger moved, by +$3.00. It nudges the `warm_70_79f`
    Kelly multiplier from 0.798 to 0.871.
  - **Google Weather:** 403 PERMISSION_DENIED since September 2 (8,153 failures).
    The owner must fix it in Google Cloud. EMOS does not use it and no public text
    is false, so it can stay deferred. Live refuses SFO's EMOS fallback, so Live
    does not trade SFO.
  - **Income:** central case about $0 to $50/month, not distinguishable from zero.
    M1 at $2,000 is capped by its $100 target-date limit, at most roughly
    +$30/month, illustrative only.
  - **Retention measured (archive-only, first run):** 15m16s, 1.4 GiB peak
    including page cache, 19.6 MiB swap, gate and FK audit passed.
  - **Slow observation read, found after release, fixed in #177:** `MIN(observed_at)`
    (added by #162) and `ORDER BY observed_at` made SQLite walk about 35,000 rows
    per station through the primary key instead of the `(station_id, local_date)`
    index. The scan held `weather.db` shared for 3 to 6 s per city, which `/proc/locks`
    sampling showed directly, and median scan time went from 18 s to about 68 s.
    `weather.db` is in rollback-journal mode, so commits waited on those reads:
    `database is locked` hit `nws_ground_truth.py` twice and `nwp_archive.py` once,
    then the publisher under prune load, because PENDING blocks new readers. A
    unary `+` fixes the plan. Writer timeouts stay at 5 s on purpose: raising them
    moves the failure onto readers. WAL for `weather.db` was not needed.
  - **Final audit at `6ad154012`:** Claude ran 10 areas and GPT 4 lanes, and each
    verified the other. No P0. GPT's five P1 claims: one refuted (humidity as a
    settlement high; its report layout was hand-written and the real Phoenix
    `MAXIMUM MM` report never produced a row), three real at P2, one real at P1
    (M1 failures invisible publicly). All fixes merged in #177.
  - **Reboot test passed, November 7 11:16 UTC:** SSH back in 24 s, swap and 13
    timers restored, 0 failed units, ledgers identical, scans and monitor resumed.
  - **Nightly chain measured:** full twenty-city run 10m27s, 223 MB peak, against
    the 2700 s limit. One SSL timeout on `open-meteo-historical-forecast` is
    tolerated by the two-strike rule and cleared on the next run.
  - **Observation tape:** hourly rather than 15-minute since October 22 at every
    station, probably upstream. The high barely suffers: mean CLI minus tape 0.14F
    before, 0.21F after. October 22 lost about 10.6 hours at every station; the CLI
    finals for that day are right and the tape is what is short.
  - **Live site QA, November 7:** 25 number checks matched the published JSON.
    No console errors, no horizontal scroll at 390, no exchange name on the page.
  - **Accepted limits from the final audit, not fixed on purpose:**
    - Closing a partly filled quote can drop a late fill: 4 of 1,733 filled orders,
      all archived V6. The fix changes exit timing, so it is a live-economics change.
    - First-row settlement verification is lost if a settle tick dies midway. No
      case seen; booked P&L is unaffected. The three unverified lots are the Phoenix
      September 27 positions, settled by the owner-approved correction.
    - No restart grace on the public scan alert: an outage over 20 minutes should
      be reported.
    - M1 fidelity halt can be missed in a millisecond crash window; next day's
      reconcile restores it.
    - Operator-only or unscheduled paths: tail-basket partial placement, research
      lead clock, NOAA December 31 backfill, non-default `REMOTE_BASE`, replay's
      partial-fill engine (masked on the database path).
    - `forecast_health.py` NWP and EMOS reads scan their small tables; unproven as a
      cause of anything.
- **Paper capital design (November 7; deployed):**
  - **Live Stability:** keep its existing ledger and order history; record one
    audited +$1,000 deposit at deploy. `PAPER_BANKROLL=2000`. Per-trade cap stays
    $30; aggregate 20% = $400, city 5% = $100, region 8% = $160.
  - **Research V7:** fresh $2,000 ledger; reference equity is simply $2,000,
    with no reserve or separate ledger/opening-capital setting. Fixed per-entry
    cap stays $90; city 18% = $360, region 36% = $720, aggregate 75% = $1,500,
    daily loss pause 15% = $300, daily goal 5% = $100 (a research KPI).
  - **M1 trial:** fresh $2,000 ledger; $10 stake and 25-contract cap stay.
    Position 1.5% = $30, event 3% = $60, target date 5% = $100, daily loss pause
    15% = $300; cumulative stop stays −$300.
  - **Archived V6 and older:** keep their real $1,000 history; never restate
    them. All accounts remain paper only.
- **November 6 snapshot (billing resolved; capital superseded November 7):**
  - **Incident, resolved Nov 7 01:23 UTC:** GitHub locked the owner's account over billing at
    about 09:05 UTC. No Actions job could start, so CI could not run and Pages
    stayed frozen at the 09:02 UTC publication. The host was healthy and kept
    pushing to `gh-pages`. Pages deploys succeeded again from 01:23 UTC Nov 7,
    after a card was added (see the Nov 10–11 incident above).
  - **Owner decisions (capital superseded November 7):** merge #162 and M1 after
    CI and deploy this one release, paper only. V7 and M1 open at $10,000; Live
    stays $1,000. Archive first, then the nightly job may delete archived,
    verified days (`bounded-delete`).
  - **AWS budget, solved:** about $19.50/month steady, about $13.40 once the old
    64 GB disk is deleted. S3 `paper_trading/` expiry is raised to 3650 days and
    was read back.
  - **Income expectation:** central case about $0 to +$50/month across all books,
    not distinguishable from zero. M1 is the only positive signal, with a read at
    60 to 65 days. Nothing here promises income.
  - **Lot 3687 (+$3.00):** the apply path needs V6 archived, so it runs after
    cutover. No active cash moves, but it feeds cross-book sizing inputs. On the
    Nov 1 copy the `warm_70_79f` Kelly multiplier goes 0.798 to 0.871, research
    sizing equity rises $3, and the 21-day pause ROI moves -4.8% to -4.4% against
    a -25% limit.
- **Owner scope (November 1–2):** find missing fixes, bugs and unfinished work.
  Explain the $43.34 October AWS bill and bring AWS under $20/month. Redesign the
  website and verify every number on `#/lab`. Make the model profitable again.
  The owner approved in chat:
  - the one-file scan-crash hotfix;
  - copying full history to the Mac and trimming AWS;
  - moving production to a t4g.small Spot host;
  - publishing the redesign after review;
  - deploying main (V7 plus the November fixes) after CI;
  - correcting wrong settlements;
  - a paper-only M1 market-recalibration trial in a new paper account, now $2,000
    under the November 7 decision. M1's entry rule replaces the model-based signal
    gates for that account only; its current limits are listed above.

  Alerts are skipped for now because there is no destination. Real-money
  trading, retention deletion beyond the November 1 trim (superseded Nov 6), and weakened risk or
  promotion gates remain unauthorized.
- **Incident, October 27 09:46 PT → November 1 14:02 PT:**
  - **Cause:** Kalshi finalized LA Oct 22 and Boston Oct 24 with the winning
    bracket label in `expiration_value` ("70° to 71°", "56° or below").
    `MarketBin.from_kalshi` passed the label to `float()` inside the rolling
    listing.
  - **Effect:** every 5-minute portfolio scan exited 1, about 1,300 consecutive
    failures. Under `set -e` the research profile never ran. No paper order was
    created in either account for five days. Monitor and settle kept running.
  - **Detection:** nothing alerted. Scheduler health only checked that timers
    were active.
  - **Fix:** owner-approved hotfix commit `45015a3d6` changed only `models.py`.
    PR #156 (`b1f02edf1`) carries the parser fix plus profile-independent scanning
    to `main`.
- **Settlement source:** Kalshi series now name "The Weather Company". Its
  settled values equal NWS CLI highs on 1018 of 1019 station-days from Aug 25 to
  Oct 31. Not a cause of losses.
- **AWS bill and hosting:**
  - **October invoice, $43.34:** on-demand t4g.medium $29.76, 64 GB gp3 $6.14,
    public IPv4 $3.72, S3 $2.45, an unused Lightsail static IP $1.25, transfer
    $0.02. AWS bills provisioned hours, not work done.
  - **Cutover, November 1 19:00–19:13 PT:** production moved to a t4g.small Spot
    host (persistent request, stop on interruption, standard credits) with an
    encrypted 60 GB gp3 root and an Elastic IP. The host is in the same subnet,
    security group and backup role. The exact old tree, units, env and journals
    were copied; all 14 timers were restored and a real publication matched the
    public manifest.
  - **Old host:** the t4g.medium is STOPPED, not terminated, with its full
    journal and disk kept for rollback. Only the owner may delete it.
  - **Expected cost:** about $14–16/month.
- **Disk and data:**
  - **Only full copy of history:** the full 48.5 GB journal is on the Mac,
    SHA-verified, in the gitignored `.local/migration-20261101/full/`. It is the
    only complete copy of history older than about 90 days. Keep it and back it up.
  - **Production journal:** trimmed with the deployed
    `prune_decision_snapshots(full_days=1, dedup_days=45)` to 17.17 GiB (Nov 1).
    It was 17.75 GiB on Nov 2 and grows about 0.57 GiB/day.
  - **Retention (Nov 2; superseded Nov 6):** the installed backend defaulted to
    archive-only, and deletion was not yet authorized. The Nov 6 owner decision
    authorizes `bounded-delete` after archive, and S3 expiry was raised to 3650
    days, so the keep-`archive-only` instruction no longer applies.
  - **Owner decision pending (soon):** under archive-only, the same-volume deploy
    backup (journal plus 1 GiB free) stops fitting about 8 days after Nov 2.
- **Production snapshot (November 2, 19:27 PT):**
  - Backend is still `2a6432e3` plus hotfix `45015a3d6`.
  - 0 failed units and 14 timers. 288 of 288 scans OK in 24 h (median tick 18 s,
    maximum 74 s). Disk 51%.
  - Spot interruptions at 12:31 and 17:07 PT, about 1 minute each, recovered on
    their own.
  - Active ledgers: Live Stability and Research V6. V6 has one open lot.
  - Paper placement flags on. Live trading off, dry-run on.
- **Where the money went (1,688 resolved positions, Jun 10–Oct 27, all accounts):**
  - Realized +$41.86 in total, which is break-even.
  - By exit type:

    | Exit | Positions | Result |
    |---|---|---|
    | Held to settlement | 602 | 98.5% won, +$538 |
    | Take-profit | 269 | +$339 |
    | Stop-loss | 515 | −$744 (holding would have been −$622) |

  - The model was overconfident on the trades it took, while prices were close
    to calibrated.
  - Same-day entries returned −17.7% ROI and next-day entries +2.0%.
- **Research verdict and M1:**
  - **Weather model:** on the full history, no policy driven by the weather model
    is profitable out of sample at taker prices.
  - **M1 signal:** the market's favorite–longshot bias ("M1": a frozen logit
    recalibration of the market price, day-ahead, first research scan of each
    UTC hour) is the only positive signal.
  - **Adversarial verification:** GO for a PAPER-ONLY test with low confidence.
    Expected ROI after the multiple-comparisons haircut is about 0% to +2.5%
    (central about +1%). Trades where the model agrees with M1 are the strongest
    lead and are pre-registered as a co-primary.
  - **Owner and implementation decisions:**
    - $2,000 capital in a fresh ledger (November 7 decision; deployed November 7).
    - $10 per entry and a −$300 cumulative loss stop. Both were calibrated to $10
      stakes, and the 25-contract and displayed-size clamps bind first.
    - Daily-loss pause at 15% = $300 at the $2,000 capital basis; the cumulative
      stop remains −$300.
- **November audit and fixes:**
  - **Audit (November 1, report-only):** found money-path defects in both
    `2a6432e3` and `main`, silent operational failures, combined account books,
    and a never-re-checked wrong settlement.
  - **PR #162:** nine fixes and an evening heartbeat hold.
    - F1 newest-observation time
    - F2 post-peak cap
    - F10 trim-only joint Kelly
    - F13 monitor isolation
    - F6 settled-lot re-check with a dry-run restate preview
    - F7 per-account city books
    - F12 report during a Kalshi outage
    - F11 backfill isolation
    - F5 per-profile scan-success health check
    - After the maximum is more than 90 minutes old, the heartbeat journals a
      read only while the post-peak cap is engaged. Otherwise the position holds
      without a read, as before.

    F3/F4, the stop veto design, were refuted. F9 remains open. The PR was
    reviewed per fix, by an integration panel and by ChatGPT, and was deployed November 7 with V7.
  - **M1 (PR #163, merged as `10e58c270`; deployed November 7):** built (a new research
    sleeve, its own ledger, stop rules, daily reconciliation and published book).
    Its review confirmed 12 findings
    and a focused re-review five more (Nov 3), all fixed: M1 never feeds Live or
    V7 sizing, budgets, vetoes, heartbeat reads or reports, an archived M1 only
    warns at the deploy gate, and scheduler health alerts on a stalled M1.
    Placement flag `PAPER_PLACE_RESEARCH_M1` defaults to off.
  - **Deploy plan:** main (V7) plus the fixes plus the five-city onboarding
    bundle. Pre-checks passed:
    - indexes current;
    - zero existing rows for the five new stations;
    - bundle verified against its pinned content SHA;
    - account cutover rehearsed on a clone of the Nov 1 journal.
  - **What the V7 deploy changes:**
    - 13 timers (the Apple refresh is retired).
    - V6 is archived, and its open lots still settle.
    - Live keeps its ledger and order history with one audited +$1,000 deposit,
      for a $2,000 capital basis.
    - V7 and M1 become active with fresh $2,000 ledgers; V7's reference equity
      is $2,000, with no reserve. Archived V6 and older histories stay at $1,000.
    - behavior-v4 fingerprints.
    - Twenty published cities.
  - **Rollback:** after V7 migrates the journal, old code cannot run on it, so
    fix forward.
- **Website:**
  - The redesign is live (PR #158; ChatGPT pre-publish GO; release receipt
    `public_verified`).
  - Audit F28: the Lab's policy lineage skips v6 once V7 is live. It will be
    fixed with the M1 page in one site release, which needs the owner's OK to
    publish.
- **Lot 3687 (LA Oct 22, Research V6, NO):** booked at 72 °F for −$2.38. The
  final is 71 °F, which is +$0.62 (+$3.00). The new settle re-check flags it.
  Applying a restatement needs an explicit apply path, because the shipped
  `paper-resettle --verify --restate` is a dry run only.

## Prior Session Brief Snapshots (through October 11, 11:38 PDT)

These retained observations are historical snapshots. The compact Session Brief
above supersedes their operational status; preserve their evidence and attribution.

- **Repository and operational consistency audit (October 11):** the owner
  authorized cleaning the repository and resolving every open PR before the
  next research stage. All eight obsolete worktrees were clean ancestors of
  current main; their ignored trading data was moved into private recovery
  storage before removal. Twenty-six obsolete local branch names were removed;
  all five unique branch heads and seven dependency PR heads were preserved in
  verified private Git bundles. Sixteen unique remote heads were also bundled;
  twenty-one obsolete remote branches were deleted and seven closed dependency
  branches were already removed by the provider. All nine old open PRs were
  resolved: useful dependency commits and the unique monitor-health correction
  are consolidated in PR #133, while superseded/incompatible drafts are closed.
  Attribution and meaningful research history remain recoverable. PR
  dispositions and validation belong in
  `docs/audits/2026-10-11-repo-consistency.md`.
  Final installed-package inspection also found the older mixed Tiptap patch
  versions had exact peer conflicts; the cleanup aligns the editor family at
  3.27.4 and groups future updates rather than retaining that hidden mismatch.
  The fresh backend snapshot at 11:01 PDT still has clean `2a6432e3`, exec-v4,
  Research ROI V6, live execution off and dry-run on, fourteen active application
  timers, zero failed units and archive-only retention. Its paper database is
  now 34.55 GiB with 16.71 GiB free: canonical backup is short **18.84 GiB**.
  All non-paper allocated bytes together are smaller than this gap; ordinary
  cleanup cannot satisfy it while preserving the journal. There is no spare
  mounted/block disk. Billing and transfer allowance were not queried again;
  the October 5 billing figures below remain a dated snapshot. No cloud
  resource, retention, provider, paid-query or real-money change was made.
  Public snapshot `5a18dd005895a4dbc33b5b75` at 10:58 PDT passed all five
  runtime hashes and three static-asset byte comparisons. It reports fifteen
  deployed cities, V6, both live flags false and stale September 5 analysis.
  The reviewed hybrid summary still explicitly represents its October 5,
  23:50 PDT batch; it is not the latest private Mac store. This artifact audit
  is separate from the later read-only desktop/mobile browser check, which
  verified V6, live $0, the dated batch, offline challengers and keyboard
  disclosure behavior without overflow or page errors. The newly built local
  dependency candidate separately showed explicit AWS-authority placeholders,
  withheld stale balances and working mobile navigation. Neither browser check
  is a V7 backend deployment or publication of the new dependency candidate.
  The latest complete Mac analysis (October 10, 15:41 PDT) retained **489**
  immutable distributions and **3,912** members across fifteen stations. Its
  151 scored identity records represent **139 unique station/lead/date
  outcomes over five dates**: 59 lead-zero, 47 day-ahead and 33 lead-two.
  The latest single-model cohort contains 137 records, including 46 day-ahead.
  Missing original provider initialization, hour completeness and training
  availability receipts still prevent promotion; these diagnostics do not
  establish after-fee profit. The fixed historical ML comparison remains
  negative and unpromoted. All five cold cities still have zero seeded NWP
  training rows; waiting alone does not onboard them. Four older final-truth
  gaps remain explicit rather than imputed.
  Since the October 6 repair, retained folders contain 42 complete batches,
  two failures and one deferred batch. Earlier pre-admission deferrals are not
  fully journaled, so this is not a complete schedule success rate. Every
  complete batch has all five expected artifact hashes. The latest complete
  batch used 111.516 wall seconds, 53.84 observed CPU seconds and about 380 MiB
  sampled RSS on clean `7460b6b4`; zero issuance was explicitly accepted with
  the raw-only evidence contract. October 9, 13:20 PDT and October 10, 09:36 PDT
  failed with process-group signaling permission errors and fatal cleanup
  errors after output creation. Existing traces do not identify the exact
  signal or OS cause. Lightweight native fixtures reproduce only the already
  handled exited-and-reapable case; the later failures remain unresolved.
  Last-success evidence was preserved, and no worker descendants remained at
  inspection. The October 11, 09:42 PDT attempt correctly deferred for AC
  power; a separate fresh admission also rejected competing load. The idle
  local LaunchAgent was temporarily unloaded at 11:06:55 PDT for source
  maintenance, preserving its plist, enabled preference and two-hour schedule.
  It was restored at **11:18:38 PDT**, loaded and idle with RunAtLoad false and
  no immediate run. Source code was frozen at reviewed `49606cd88`; only a
  README copy correction was dirty at restoration. Installed `--scheduled
  --checks-only` correctly deferred for competing load, with no new run folder,
  changed last-success receipt, provider call or full job. New private
  diagnostics retain the separate primary/cleanup/reaping stacks and exact
  failed signal/phase/process facts, while all live-child and cleanup failures
  stay fatal. This repairs lost diagnostic evidence, not the unproven OS cause.
  The 300/120-second limits, half-core pacing, one numerical thread, 2-GiB RSS,
  native power/thermal/load guards and 8/96 request ceilings remain unchanged.
  Recurring AWS exports remain off, live allocation remains $0, and new-city
  onboarding, safe recovery and full V7 activation remain separate next work.
  PR #133 merged at **11:37 PDT** with both Python gates (3,750 tests each),
  zero Semgrep findings and 220 web tests passing on the exact final candidate;
  its merge tree `92f75c9d5` is identical. Five newly generated dependency PRs
  (#134–#138) were then reviewed, privately bundled and closed. Four have
  incomplete/incompatible dependency contracts; the optional tailwind-merge
  bump is deferred rather than classified as broken. This second review found
  existing Pro beta.7 requires HeroUI React/Styles >=3.2.2. The minimal follow-up
  pins that pair at 3.2.2 and retains the older compatible React Aria line;
  it does not adopt the incomplete 3.2.6/beta.10 upgrades. Actual installed UI
  peers now have a required CI guard after licensed setup, alongside existing
  editor coherence checks. React runtime/type version updates are grouped.
  The corrected follow-up passes all 76 inspected Pro/HeroUI/editor peer
  contracts and the required guard's 35 UI/runtime/type contracts, frozen
  installation, lint, 220 web tests, build and desktop/mobile interactions.
  Licensed artifact hashes are unchanged. Negative metadata fixtures reject
  the prior baseline and incomplete updates; final required CI and merge
  evidence remain in the follow-up PR. No dependency release was deployed.
  A later push exposed two actual core dependency alerts created after #133
  landed: `GHSA-cp6q-959q-f8rh` (fixed 3.30.4) and
  `GHSA-j95f-988m-3j2f` (fixed 3.30.5). The final follow-up moves all eight
  direct editor pins and twenty-one overrides together to **3.30.5**, the
  minimum common patched release. The earlier 3.27.4 alignment is historical,
  not the final security baseline. A native probe reproduced the older
  prototype issue, and a new real helper/DOM-serializer regression passes
  against 3.30.5. Final candidate evidence belongs in PR #139; it must pass
  required checks before landing. This still does not deploy the AWS backend.
  Actual editor commands then caught duplicate ProseMirror model classes that
  peer/version bounds alone missed. All model ranges allow 1.25.12; one exact
  override unifies it. Seven obsolete ignored installed copies were narrowly
  removed before frozen reinstall. Five focused editor tests pass, including
  real list/blockquote commands and the prototype regression. CI now also
  checks thirteen pm dependency bounds alongside thirty-five UI peer contracts.
  The corrected installed graph passes **223 web tests in 46 files**, and all
  eight model consumers resolve the same physical 1.25.12 package. Licensed
  hashes and the existing security overrides remain unchanged.
  The final security candidate also passes build, static budgets and fresh
  desktop/mobile DOM/screenshots/interactions without page errors or overflow.
  All thirteen expanded guard fixtures pass; preview/browser processes stopped.
  The final checks-only schedule verification at **11:38 PDT** on clean
  `92f75c9d5` passed native admission, remained loaded and idle, started no
  batch and preserved all prior evidence. The OS signaling cause remains open.

- **Scheduled-run audit (October 6, 18:11 PDT):** retained private worker history
  contained seven complete receipts, one resource-load deferral and four failed
  attempts; this includes earlier manual executions and is not seven fresh
  scheduled four-job runs. The last complete analysis finished at 12:19 PDT,
  using 115.396 wall seconds, 54.46 observed CPU seconds and 369.8 MiB sampled
  peak RSS under the unchanged 300/120-second ceilings. The current separate Mac
  store holds 93 immutable distributions, 744 members and 93 lineage rows across
  fifteen stations and four target dates. The last successful report evaluated
  84 versions. Three scored identity records represent only two distinct
  station/lead/target outcomes over one completed weather date. All three are
  near-end-of-day lead-zero diagnostics, not day-ahead or premarket outcomes;
  repeated SFO model identities are not independent observations. These do not
  establish calibration or after-fee profit. Historical challenger scores remain
  unchanged and negative; no model or bankroll is promoted.
  Two raw-only batches aborted audits because the collector intentionally
  exits one when it issues no distribution. The final batch's eight requests
  returned valid forecast/truth responses: this was not a provider outage.
  Las Vegas, Minneapolis, San Antonio, New Orleans and Washington DC have zero
  matched seeded NWP training dates against the unchanged sixty-date minimum.
  The collector retains their live responses but does not append them to the
  training archive, so waiting alone cannot onboard these five cities. An
  explicit source-preserving training/onboarding path remains necessary.
  Two other attempts reported permission errors after output creation. A native
  harmless-child reproduction confirmed macOS process-group signaling can
  return permission denied after a child exits but before it is reaped; the
  original receipts lack stack frames, so the exact signal in each past attempt
  is unknown. Preserve real signaling failures for a live child and descendant
  cleanup rather than broadly ignoring permission errors.
  At 18:13 PDT the idle local job was temporarily disabled for source-repair
  maintenance, preventing scheduled starts during edits. It was re-enabled at
  18:20 PDT for a clean-source installed verification; the loaded two-hour job
  is enabled again, with no changed power setting or limit.
  The reviewed repair accepts raw-only collection only with fresh exact
  research/source/clock/export evidence and the collector's exact final stdout
  summary; a post-receipt rotation crash remains rejected. Worker receipts keep
  zero issuance explicit while all four offline audits can proceed. The
  supervisor recovers only after reaping its exited child, retries descendant
  cleanup and raises a fatal cleanup error rather than hiding it behind a
  collector exit or resource deferral. Owner-only error files now retain
  traceback and cause. Native operations validation passed 35 tests; root's
  combined gate passed 132 tests and 74 subtests; independent provenance/guard
  validation passed 63 tests and 74 subtests with stable source hashes. The
  collector, model fingerprint, training floor and all resource/request limits
  are unchanged. The actual installed job completed at 18:22:08 PDT on clean
  candidate `707ad9cf2`: all four audits succeeded, eight free-provider requests
  produced twelve new distributions, and the store reached 105 versions and
  840 members across fifteen stations. The receipt used 108.714 wall seconds,
  52.24 observed CPU seconds and 370.5 MiB maximum sampled group RSS under
  300/120-second limits. All five output/lineage hashes and the paired collector
  export matched; launchd reported exit zero. Recurring AWS exports remain off
  and live allocation remains $0. This run establishes installed operation,
  not day-ahead qualification, profitability or new-city onboarding. Required
  exact-candidate CI remains the merge gate; no AWS deployment is included.
  Fresh public inspection at 18:11 PDT matched all five runtime hashes against
  stable snapshot `fb57f3475d2b9e3fd79051e0`; active policy remains V6, both live
  flags are false and the hybrid artifact still matches its reviewed October 5,
  23:50 batch. This audit made no AWS mutation, provider request, power-setting
  change or live activation. Full V7 activation, verified recovery, new-city
  training and prospective net-fill evidence remain unfinished.

- **Hybrid implementation and authorization (October 5, 23:23 PDT):** in this
  chat the owner authorized designing and implementing bounded Mac/AWS
  delegation, superseding the earlier pause on local scheduling. Real money,
  increased AWS charges, hardware/power changes and sustained intensive local
  computation remain forbidden. AWS retains its ledger, operational collection
  and public runtime authority. The Mac implementation provides two-hour
  offline-first audits, fixed chronological ML comparisons and a separate free
  noncommercial prospective weather shadow. Native AC/thermal/memory/load/disk
  admission, one numerical thread, half-core pacing, a five-minute scheduled wall
  deadline, two-minute observed CPU budget, 2-GiB sampled process-group RSS limit and a
  shared lock bound work; resource warnings terminate descendants and preserve
  the last successful result. Recurring AWS downloads default off because
  remaining free egress has not been verified. Source/input hashes bind results.
  The actual full Strategy builder is prepared and exercised on a small isolated
  fixture, but requires a complete verified weather snapshot and guarded import
  before replacing production work. See `docs/local_compute.md` and
  `docs/design/plans/2026-10-05-hybrid-v7.md` for workflow and limits.
  The four-city rotating LaunchAgent is enabled with no installation-time run.
  Its original six-hour schedule's first complete execution finished at
  October 5, 23:32:31 PDT:
  all four research jobs passed, exactly eight free-provider GETs produced
  twelve new issued forecasts (fifteen retained), source/input post-hashes
  matched, 20.335 wall seconds and 8.57 observed CPU seconds were used, with
  366.9 MiB maximum sampled group RSS. No issued target is resolved yet. The
  earlier real SFO sample made two free requests, issued three original
  distributions, used 1.15 observed CPU seconds and 263 MB sampled memory, and
  correctly kept preliminary NWS truth nonfinal. Latest-only CLI retrieval on
  a thirty-hour city rotation could miss final reports; gaps are explicit, not
  imputed. SIGTERM/SIGHUP now clean up separately sessioned children. Final
  independent focused validation passed 101 tests and 31 subtests.
  The October 6, 00:14 PDT refinement is installed, enabled and admitted by
  native checks: every two hours, four cities, approximately ten-hour city
  revisits. Installer and each `--scheduled` invocation reject weakened limits
  before work; the manual full Strategy helper retains separate 20/10-minute
  ceilings. Twelve nominal scheduled runs are capped at 60 wall/24 CPU minutes
  per day, below the original 80/40 maxima, with the same 96-request UTC-day
  ceiling including failures/manual calls. NWS's morning full-day and afternoon
  interim reporting supports shorter revisits, without guaranteeing complete
  truth. No power/hardware setting or AWS download was changed. Independent
  revalidation of the revised installer/runtime passed 165 tests and 46 subtests.
- **Research decision (October 5):** the fixed exploratory comparison covers
  6,656 matched cases over 246 distinct target dates with zero qualified
  original vintages. Minimum-CRPS location/scale calibration worsened CRPS
  versus existing bias correction (1.3090 versus 1.2944°F); shallow boosted
  quantiles worsened mean pinball loss (0.4741 versus 0.4683°F). Both remain
  unpromoted. Raw historical weather error is not after-fee trading evidence.
  New Mac shadow records have a separate producer/model identity and cannot
  extend the AWS ledger or satisfy its V7 readiness clock. Capital feasibility
  code preserves gross losses, fixed observed fills, complete zero/outage days,
  blocked bootstrap uncertainty and engineering risk assumptions. Live
  allocation remains $0; no evidence-backed initial-bankroll optimum exists.
  October 31 is an engineering/evidence review date. Thirty completed V7
  post-change weather dates cannot mature by then from this undeployed state.
- **Billing and recoverability snapshot (October 5, 23:04 PDT):** authenticated
  billing showed $8.00 month-to-date, $54.50 October forecast and $52.81 September
  actual. The user previously released both unused Lightsail allocations;
  22:50 inspection found all Lightsail inventories empty. Their approximate
  $7.30/month forward saving is separate from unchanged EC2 hourly pricing;
  past charges remain. Lower CPU load does not itself reduce provisioned cost.
  No downsize is justified by an instantaneous quiet reading: the dated archive
  peak already exceeds a 2-GiB candidate's capacity. No paid expansion,
  commitment, retention deletion or cloud resource mutation was performed.
  The transaction-aware 31-GiB paper replica completed integrity/foreign-key/
  checksum verification at 22:54:58 PDT; FileVault is enabled and the local WAL
  is empty. This local receipt does not satisfy the durable S3 independent
  restore/cutover contract. AWS's journal was 31.04 GiB with 20.13 GiB free;
  the canonical backup gate was short 11.91 GiB. No demonstrated disposable
  content can close that gap. Preserve archive-only policy and defer backend
  activation rather than bypass recovery or increase spending.
- **Current runtime snapshot (October 5, 23:02–23:04 PDT):** all five public
  artifact hashes matched a stable manifest. Backend remained September 4
  source `2a6432e3`, execution `exec-v4`, fifteen deployed cities and Research ROI
  V6; neither V7 append-only issued/member table exists there. Historical
  analysis remained September 4 (`ANALYSIS_STALE`). Live Stability realized
  equity was $1,053.67 and Research ROI V6 $1,017.93, each an economically
  separate $1,000 simulation ledger, with two and five open positions respectively.
  Never combine their bankrolls or borrow their results for V7. All fourteen
  inherited timers remained active, twenty-nine canonical units passed integrity,
  no unit failed and no maintenance marker existed. Live execution was disabled
  and dry-run enabled. Source configures twenty cities; this is not proof of
  deployment. See `docs/audits/2026-10-05-hybrid-v7-verification.md`.
- **Hybrid release validation (October 5–6):** the initial local full suite passed
  3,658 Python tests with ten skips and 31 subtests. All 216 web tests passed;
  compilation, build, icons, project health and diff checks passed. Lint retains
  two existing Fast Refresh warnings. Observed landing assets remain 224.26 KiB
  JS and 18.87 KiB CSS, within budget. Semgrep is absent locally; required exact-
  candidate CI supplied it before merge. Desktop interaction shows the active
  V6 identity, separate Mac collection, both negative model comparisons, 6,656
  cases, 246 dates, zero qualified original historical vintages and $0 live
  allocation. Historical July fixture labels were independently checked:
  they are static climatology/LSTM studies; live forecasts use current city and
  signal feeds. Phone checks at 390 and 320 CSS pixels verified expansion,
  keyboard reopening, the negative evidence and no horizontal overflow or page
  errors. The hybrid source merged in PR #130 at October 6, 00:20:58 PDT, merge
  `99523304c06e132be18e381d961deafa537314ec`. Exact candidate `18deb2d6b`
  passed both Python gates (3,732 tests, eleven skips and 46 subtests), 218 web
  tests, build and browser-observed budgets. Required Semgrep found zero
  blocking findings. The guarded static release succeeded and verified all
  app/runtime hashes at Pages `30b3eec92a306f93e12ae093ff8a1212c0dc84d7`.
  No backend cutover or new cloud resource was made.
  A final bookkeeping correction preserves weather model cohorts across
  documentation-only Git changes while still binding implementation, seed and
  model-policy changes. Original records remain untouched. The independent
  combined focused gate passed 103 tests and 31 subtests after this correction;
  root independently passed 92 affected tests and 31 subtests. Exact final CI
  was subsequently satisfied on the final exact candidate.
  A subsequent clean-source integrated run finished October 5, 23:50 PDT at
  `7e39093de`: eight requests, twelve new forecasts (twenty-seven retained),
  20.013 wall seconds, 8.6 observed CPU seconds and 366.8 MiB peak sampled RSS.
  All four jobs succeeded with source/input hashes preserved; no issued target
  had completed. Its reviewed public summary allowlists dated measurements and
  paired receipt hashes only. A separate paragraph discloses these collected
  versions without changing historical qualified vintages (zero), AWS policy
  identity or readiness. Final affected validation passed 161 Python tests and
  31 subtests plus all 218 web tests; build, lint and icons passed. Independent
  review hardened public date/schema/digest/count validation and privacy.
  Desktop, iPhone-emulated 390-pixel and 320-pixel browser checks verified the
  dated twelve-forecast/eight-request/20-second batch, unchanged historical zero,
  both negative comparisons, expansion and keyboard reopening, with no overflow
  or page errors. Exact-candidate CI, merge and static publication subsequently
  passed; the published dated batch remains the October 5, 23:50 snapshot.

- **Final hybrid delivery (October 6, 00:26 PDT):** PR #130 is merged; the root
  checkout was fast-forwarded to the merged source while preserving another
  existing main worktree. The installed two-hour job's actual clean-source
  `--scheduled` run completed at 00:15:53 PDT on `18deb2d6b`: eight free
  requests, twelve new forecasts (39 retained), all four jobs successful,
  19.909 wall seconds, 8.14 observed CPU seconds and 367.8 MiB sampled peak
  group RSS. The 300/120-second limits and all source/input identities passed;
  AWS export was disabled and live allocation remained $0. The public batch
  intentionally remains its dated earlier clean run; later private collections
  do not automatically publish. Production desktop and iPhone-emulated mobile
  checks verified V6 identity, disabled live flag, $0 allocation, the dated
  collection, 6,656/246/zero historical qualification and both negative
  challengers, with actual expansion, keyboard reopening and no page errors
  or horizontal overflow.
  Independent inspection at 00:25:15 PDT found stable public snapshot
  `64cd055f16c2d9ccee7d7272`, matching all five hashes, ready status on four
  runtime artifacts and preserved Strategy research. The dated hybrid summary
  matched SHA-256 `1703ae54f194a9d8135623c59e00cda129604ec7796b22823c91cb488a91597d`.
  Runtime enforcement was independently reviewed and tested without a blocker.
  The full Strategy helper has only fixture validation; complete weather
  snapshot, durable independent restore, backend activation,
  source-matched cache import, downsize evidence, positive prospective net-fill
  edge and any evidence-backed bankroll recommendation remain unresolved.
  An October 6, 00:07 PDT safety inspection still found clean backend `2a6432e3` /
  `exec-v4` / V6, live disabled/dry-run enabled, all fourteen timers active,
  no failed unit/maintenance/deadman state, and installed archive-only default.
  Journal size was 31.064 GiB, free backup capacity 20.093 GiB, WAL empty;
  the snapshot-plus-1-GiB gate was short 11.971 GiB. Preserve that deliberate
  backend deferment under the owner's no-increased-spend constraint. No risky
  retention deletion, recovery bypass, hardware/power change or live activation
  occurred. The October 31 review cannot certify 30 completed V7 weather dates.

- **V7 audit (October 5, 19:56 PDT paper snapshot):** Live Stability and Research
  ROI V6 remain economically separate paper ledgers, each initially $1,000.
  Their realized equity was $1,058.67 and $1,017.93 respectively. Mean realized
  P&L over complete calendar days was $0.98 and $0.30, including zero/outage
  days and excluding activation/current partial days. V6 captured 4.88% of
  requested contracts; its 72.16% win rate barely exceeded the observed payout
  break-even rate. Atlanta contributed −$123.98. Ten matched account histories
  and 170 unassigned legacy roots are retained separately; the latter include
  158 resolved roots and −$66.1495 without an invented bankroll or ROI.
  Never combine these accounts or attribute older results to V7.
- **Source release and history:** V7 merged in PR #127 on October 5 at 21:01
  PDT, merge revision `2ce54c9c7989ebb83ba75c5ec800dfdae687a1c7`. Both Python
  versions and the licensed web/build/browser bundle gate passed on exact
  candidate `c93f9706b`; the Python 3.13 full gate includes Semgrep. V7 starts a
  new research identity and copies
  current-main numeric controls without loosening gates. V6 filled exposure,
  ledger events, goals and losses retain their original lineage. Old-generation
  unfilled remainders expire at initialization before new-generation execution.
  V7 corrects incomplete/source-mixed weather inputs, outcome-conditioned sigma,
  serve-date truth leakage and challenger-policy mismatch; couples report
  probabilities to their own distribution; isolates maker tape by economic
  account; conserves exit depth and request-start quote age; guards dataset
  promotion/availability/station scope and repeated-vintage MOS counts; parses
  signed settlement labels; expands archives and shows all published eras.
  New served forecast/member evidence is append-only. Unknown initialization
  and hourly completeness remain NULL. Old outcomes are not silently restated.
- **Data and validation boundary:** a bounded October 5, 20:35 PDT read-only
  export retained 125,170 NWP member rows, 5,484 CLI rows and 22,970 EMOS rows.
  Source-separated reconstructed pairs scored 10,642 cases over 355 dates:
  1.80°F MAE, 1.30°F CRPS and 88.85% nominal-90% coverage, independently checked.
  No scored row was recorded by its nominal serve day; these are retrospective
  diagnostics, not original vintages, V7 performance or promotion evidence.
  A strict fixed bias-only comparison on 4,890 paired cases over 163 dates
  improved CRPS by 1.44%, MAE by 0.027°F, with sigma unchanged. It diagnoses an
  existing serving correction, remains exploratory, and proves no trading edge.
  See `docs/research/2026-10-05-v7-audit.md` and its hashed baselines. The $40/day
  and 5%-daily objectives remain unproven; at that earlier audit the proposed
  October research schedule had no recurring automation installed. The newer
  bounded local schedule is described above.
  Core V7 local validation passed 3,533 Python 3.13 tests with nine skips,
  211 web tests, build, compilation, icons, health and diff checks. Desktop and
  393/320px browser checks verified retained negative/zero eras, keyboard
  selection, evidence expansion and no overflow/errors. Initial observed assets
  were 224.26 KiB JS and 18.87 KiB CSS; two prior Fast Refresh warnings remain.
  Local Semgrep was unavailable; the required GitHub full gate passed.
- **Operational snapshot and deliberate deferment (October 5, 21:49 PDT):** the host was healthy,
  twenty-nine canonical units passed integrity, no unit failed and maintenance
  was absent. All five public artifact hashes matched a stable manifest.
  Installed backend remained September 4 source `2a6432e3`; historical analysis
  also remained September 4 and readiness reported `ANALYSIS_STALE`. Source
  configures twenty cities but verified deployment still covered fifteen.
  The journal was 31.02 GiB with 20.17 GiB free on a 64 GiB disk; canonical
  backup verification requires about 32.02 GiB free. All fourteen original
  timers were enabled and active. No V7 backend deployment, storage
  purchase, retention-policy change or live-row deletion occurred. Preserve the
  deployed archive-only setting during cutover; current-main defaults differ.
  Real-money execution remains disabled. Three Phoenix final-truth warnings
  remain unproven; do not invent settlement. Capacity remediation, guarded
  cutover, refreshed analysis and prospective evidence remain required.
- **Repository integration:** the primary local checkout now tracks merged V7
  source on `codex/weatheredge-v7-local` and is clean. The inherited September
  and October edits were committed intact on the local preservation branch at
  `8649030b1`; draft PR #116 remains separate, unpromoted research. Superseded
  PRs #99, #29 and #103 were closed after their changes were verified integrated.
  Unique incident research and dependency work remain open. No history or
  assistant attribution was removed. Capacity expansion to 128 GiB was previously
  proposed for approximately $6.14/month additional storage. The current user
  instruction forbids increased AWS spending; no such purchase is authorized.
  A static-deployment review reproduced the existing web script partially
  replacing the live tree and falsely declaring public delivery. The V7
  follow-up stages/hashes the app, excludes local runtime JSON, atomically
  exchanges directories under the installed publisher's exact lock, loads its
  native systemd environment and directly publishes without backend builders.
  Exact Pages success, public asset hashes and all five JSON/manifest hashes are
  required, with atomic restoration/republication on failure. PR #128 merged
  October 5 at 21:38 PDT as `88d1cb8f0` after exact-candidate CI passed 3,568
  tests with nine skips on both Python versions, Linux atomic-exchange stress,
  Semgrep, 211 web tests and licensed build/bundle checks. Static delivery from
  that revision passed at Pages commit `802333808a052868e57a14be2874820f702f32b8`,
  successful October 5 at 21:42 PDT. Public desktop and 393/320px canaries
  verified the dated audit link, V2 zero results, V5 losses, keyboard selection,
  one visible panel and no page errors or horizontal overflow. The active
  artifact still correctly says V6. This does not satisfy the blocked journal
  backup/backend cutover gate; no backend deployment ran concurrently.
- **Build-dependency incident and correction:** the first static build ran with
  ignored installed MapLibre 5.24.0 despite source/lockfile pinning 6.4.1. It
  published a complete tree but did not establish locked-dependency parity. An
  attempted unit interruption arrived after success and caused no rollback.
  A subsequent frozen install resolved MapLibre 6.4.1 and retained licensed
  HeroUI Pro beta.7; all 211 web tests passed. The corrected build then passed
  guarded publication and public hash verification at the commit above.
  Future deployment requires a frozen install before build/remote transfer.
  Focused checks passed 212 tests with one local Linux-only skip; independent
  review passed 110 with that same skip. A failure regression proves no build,
  remote call or false success. No paper journal, trading policy, or billing
  setting changed. The local editable package metadata is now 0.7.0.
- **Phoenix source check (October 5, 21:20 PDT):** the September 27 post-day
  NWS CLI maximum is missing, and none of twenty-two inspected CLI products
  establishes a numeric final correction. Monthly CF6 contains 97°F, but its
  final-posting marker does not mean final data under NWS guidance. A later
  100°F report belongs to September 26. The three separately owned paper
  positions remain unresolved. V7 alert copy now correctly requires explicit
  station/date final-truth recovery and verification; auto-settle does not fetch
  live CLI. All eighty-four Strategy tests passed. Official raw sources/hashes
  are preserved privately; no production or account mutation occurred.
- **Budget-first follow-up (October 5, 22:28 PDT):** the user questioned paid
  expansion and requested an explanation of staying within budget. A read-only
  SQLite header check found zero free pages in the approximately 31.03 GiB
  journal; ordinary compaction cannot recover the roughly 11.86 GiB backup
  shortfall. Local database backups were empty and ordinary caches too small.
  Paid expansion is one option for the current same-volume backup gate, not an
  intrinsic V7 hardware requirement. The workstation has about 455 GiB free.
  SQLite's official remote-copy utility offers a consistent off-server snapshot
  candidate; it is not installed, integrated, or validated here. Any alternate
  path must retain encrypted off-host recovery, independent checksum/integrity/
  foreign-key verification, cutover-time lineage, and immutable analysis input.
  No bypass, paid purchase, live-row deletion, retention change or backend
  activation occurred. The September 5 cost audit recorded a $28 target and
  approximately $51.19 recurring estimate; current billing and discounts remain
  unverified. A fresh October billing read could not use local AWS credentials,
  and the production role denied Cost Explorer access. Owner-authorized billing
  access is required to establish current accrued charges and forecasts; host
  health or public pricing cannot substitute for that account evidence.
  Review compute and full-snapshot retention before recommending
  more recurring spend. Preserve full research history while designing hot/cold
  storage and a budget-compatible verified deployment path.

## Prior session briefs (dated snapshots)

- **Session Brief of October 12–15 (superseded November 2):** the bullets below were the
  Session Brief until the November 1–2 session.
- **Owner scope (October 12):** verify and complete five-city attributed training,
  missing final reports, budget-compatible recovery and V7 activation across the
  two active paper profiles, then gather realistic prospective evidence before
  selecting real capital. The owner wants activation today and better results.
  The owner explicitly approved the proposed one recovery/cutover attempt up
  to $1 and confirmed a new **$40 total AWS budget per calendar month**, including
  existing infrastructure, storage and backups. This supersedes the previous
  zero-increment spending restriction. The recovery allowance belongs inside
  the monthly cap, not on top of it. Persist it across failed attempts and month
  rollover; another paid attempt needs a new authorization. Do not deploy or add
  charges based only on month-to-date headroom: verify the projected full month
  and each month of retained backup storage. The last verified forecast was
  $54.50 on October 5, so the $40 cap is not yet proved feasible. October 12's
  console session has expired; fresh billing sign-in is pending. Real-money
  trading, retention deletion, weakened risk or promotion gates, and sustained
  intensive Mac work remain unauthorized.
  A same-day profit improvement cannot be demonstrated from a new policy era.
- **Latest production snapshot (October 15, 14:15 PDT):** AWS remains clean
  September 4 backend `2a6432e3`, exec-v4 and fifteen deployed cities, with no V7
  weather-vintage/member tables. Both paper placement flags remain on; real
  execution is off and dry-run on. Canonical integrity passed for all 29 units,
  zero units failed and no maintenance marker exists. The paper database is
  37.29 GiB with 13.53 GiB free; local canonical backup still cannot fit.
  No source cutover, S3 backup upload or history import has occurred. Source
  main includes bounded recovery PR #147 at `4a089719c` and Mac control PR #153
  at `1b3c40b4a`. The exact merged-main Python 3.12/3.13 and Web checks passed
  for `1b3c40b4a`; this is source validation, not an AWS backend release.
  Latest public artifact verification remains the dated October 11 snapshot;
  fresh publication must not be presented as fresh historical analysis.
- **Current cost/recovery decision (October 15, about 15:00 PDT):** current
  hosting remains the same 4-GiB ARM server at $0.04/hour, one 64-GiB gp3
  volume and standard CPU credits; there is no elastic IP allocation to remove.
  Existing S3 lifecycle/versioning was freshly verified unchanged. Daily
  standard-storage bytes declined from 144.73 billion on October 12 to 89.41
  billion on October 14 under existing lifecycle expiration; no retention was
  deleted by this task. A same-memory Spot proposal, capped at $0.018/hour and
  reusing the existing journal disk, estimates $39.76 for October if the old
  server stops by 18:00 PDT today, and about $31.03 for a full later 31-day month.
  It includes retained temporary boot storage, existing S3, IPv4, the approved
  $1 attempt and a reserve. It is a conditional planning estimate, not verified
  spend-policy evidence. Owner acceptance of interruption/collection gaps and
  keeping the old server stopped after a failed cutover is pending; do not
  launch Spot or schedule shutdown based only on this proposal. The Mac is
  actually on battery, so the one bounded independent restore also awaits AC.
  Background research remains OFF even if manual maintenance proceeds.
- **Latest loss update (October 15, 14:27 PDT):** a fresh bounded, query-only
  same-transaction AWS audit found October 12–14 completed PDT P&L of −$3.64
  for Live Stability and −$31.2722 for Research ROI V6, with $1.10 and $3.21
  included fees. October 5–14 totals are −$38.42 and −$52.7794 respectively.
  October 15 is partial: +$2.19 and +$3.48. Realized ledger equities are
  $1,033.4485 and $970.3159, each from a separate $1,000 opening account.
  Both independently match opening cash plus retained realized order P&L;
  this includes still-open partial-expired filled lots in cost basis, and
  zero outstanding reservations. Full market marks remain unavailable. These
  are paper outcomes under the installed old policy, not V7 results. New
  indexed traces reproduce model-veto then catastrophic-stop exits in Boston
  and Denver. Research V6's Houston October 13 logical position lost $16.87
  across two close lots; Denver October 14 lost $11.55 across two lots. These
  observed exits do not quantify avoidable loss or prove a V7 counterfactual.
  The October 11 all-account/order-lifecycle reconciliation remains the last full
  reconciliation; this latest bounded summary is not a replacement for it.
- **Recent paper losses:** October 5–10 completed PDT booking dates lost $38.21
  in Live Stability and $19.6772 in Research ROI V6. Their separate realized
  ledger equities at 21:57 PDT are $1,034.8985 and $998.1081, each from its own
  $1,000 paper account. October 11 is partial: +$3.43 and −$1.83. Never combine
  these capitals or borrow V6 results for V7. Live's recent Dallas, Atlanta and
  Austin attribution is −$13.95, −$12.54 and −$8.02. V6's full retained winners
  at the earlier 13:03 PDT snapshot earned $513.7007 while losers cost
  $512.5426. That snapshot's 71.90% win rate barely clears
  its 71.85% observed payout break-even rate. Fees are included, not subtracted
  twice. Bounded monitor traces show normal stops vetoed by still-high model
  probabilities, followed by worse catastrophic exits; the model reads were
  minutes old. No avoided-dollar claim or recent partial-loss-memory incident
  is established by the nine sampled roots. Full sanitized evidence is in
  `docs/audits/2026-10-11-v7-priorities.md`.
- **Five-city training actually collected:** Las Vegas, Minneapolis, San Antonio,
  New Orleans and Washington DC now each have 120 matched final-truth dates at
  leads 1 and 2 with eight named models: 9,600 reconstructed NWP rows and
  600 attributed final observations in the transferable bundle. Fourteen
  original NWS finals retain their source/clocks, with matching independent
  IEM corroboration appended from retained responses using zero new GETs.
  These data are in the separate Mac store. Root independently verified counts, final-truth joins,
  raw-evidence references and zero FK errors. Current retrieval clocks, raw
  hashes, station/model scope and provider attribution are preserved; original
  initialization/availability remains unknown. These are training values, not
  originally issued historical vintages, AWS evidence or paper profit. AWS
  onboarding requires the separate guarded import after safe cutover.
- **Final reports recovered:** the four older Mac gaps have original archived
  NWS text/hashes: Los Angeles October 5 = 101°F; Austin October 6 = 90°F;
  Denver October 6/7 = 87/81°F. Two exposed a parser defect: valid record-high
  tokens `101R` and `87R` were rejected. Both parsers now accept only an official
  optional R flag on a complete integer token; missing/malformed/fractional
  values stay rejected. Retained raw reports replayed with zero new GETs.
  Phoenix September 27 remains explicit M in its archive; the three AWS paper
  positions must remain unresolved. A fresh 13:33 PDT AWS indexed audit found
  464/465 final station/dates for September 10–October 10, with Phoenix the
  sole gap; the four Mac recoveries were already final in AWS. One additional
  native-guarded GET retrieved the original Phoenix report: it truly contains
  MAXIMUM MM, not a rejected numeric record flag. Record/normal/last-year
  columns cannot substitute. No numeric final exists to settle those positions.
  Houston uses KHOU (October 10 = 86°F), not KIAH. Initial historical recovery used eighteen bounded free GETs,
  within eight per batch and the shared 96/day ceiling. No paid provider used.
- **Recovery/cutover preparation:** the 21:48 PDT journal is 34.82 GiB with
  16.37 GiB free, still short for canonical backup plus margin. An opt-in compressed
  S3/offhost restore path is implemented and under exact-candidate validation:
  shared installed-worker lock and configuration hash, exact bucket/prefix/
  region plus hash-bound 24-hour operator evidence of existing 35-day retention
  and enabled versioning (no IAM expansion), 8-GiB hard archive
  ceiling, encrypted/versioned durable S3, independently downloaded manifest,
  raw/compressed hashes, full SQLite integrity/FK checks, FileVault and native
  Mac guards, frozen source identity immediately before transfer. Sampling
  suggests about 4.72 GiB compressed but does not guarantee that size. After the
  owner signed in, actual billing/control reads at 21:49–21:54 PDT found no
  active credits or applicable S3 free storage, $16.59 month-to-date charges,
  and billable S3 storage at $0.026/GB-month. Internet transfer out is 32.756 GB
  under the 100-GB global monthly allowance; free transfer does not make retained
  storage or requests free. Existing snapshot versioning is Enabled, with
  35-day current expiration plus seven noncurrent days; cost evidence must cover
  both periods. The October 11 zero-extra-spend deferment is superseded by the
  October 12 explicit one-attempt approval and $40 total monthly cap. The prepared
  bounded-spend path uses conditional single-PUT parts and a persistent full-cap
  reservation; it cannot leave incomplete multipart uploads outside the verified
  lifecycle. Fresh whole-account projections must fit $40 in every retained-
  storage month, including the full $1 allowance. No cost policy is fabricated
  and no AWS write or deployment has occurred. Latest read-only AWS source
  inspection at October 12, 20:29 PDT still found exec-v4 and no V7 tables.
  A bounded native supervisor probe on October 12 passed actual pause/resume
  and cleanup signals after AC power was connected; it did not prove a full
  database restore. Fresh native admission remains required. Full independent
  restore has not run.
  An opt-in SHA-pinned raw-replayed weather-only bundle import runs while
  maintenance holds every producer and refuses conflicts before timer recovery.
  Installed archive-only behavior must be explicitly preserved at cutover:
  its old default is archive-only while current source defaults bounded-delete.
- **V7/prospective boundary:** V7 source already changes correctness for both
  active profiles. Live Stability retains its economic ledger with a fresh
  evidence cohort; Research ROI gets a new V7 account while V6 filled exposure
  settles. Archived generations remain entry-frozen. New source links decisions
  to exact content-verified immutable served vintages with a compact allowlisted
  receipt; missing initialization, hour completeness, truth-publication and
  serving-code provenance stays explicit and unqualified. No admission gate is
  relaxed. At least thirty completed independent prospective weather dates in
  one account/policy plus realistic net fills, fees, gross losses, exposure and
  positive uncertainty evidence are needed before capital selection. The
  present evidence does not support an initial real-money bankroll; live $0.
  Exact merged-main CI at `a1c2d6e32` passed Python 3.12/3.13 with 3,878 tests
  each, twelve skips, 74 subtests, zero Semgrep findings and Web 223 tests/all
  build gates. Independent reviews recomputed loss/fee/position conclusions,
  passed fifty recovery tests and 54 account/lifecycle cases. Fresh AWS indexes
  match current reporting definitions and all retention indexes exist, avoiding
  another full-size index build. The pinned five-city bundle has no AWS history
  conflicts and reverified locally. During a future guarded deployment, stage
  paper placement off until fresh V7 forecaster rows for all twenty cities are
  verified, then restore the existing paper flags. Preserve real-live off/dry-run
  on and all archived account attribution.
- **Local operation (owner switch, October 15):** the owner requested an easy
  way to stop Mac background research while using battery power. WeatherEdge
  Control is installed in the user's Applications folder with a Desktop
  shortcut and Turn Off / Turn On buttons. Both buttons were driven through
  the native UI and verified against launchd and the shared worker lock. The
  final saved preference is **OFF**, LaunchAgent unloaded/disabled and worker
  idle. Keep this preference across source maintenance, reinstall and reboot;
  do not silently restore the old enabled schedule. The control app exits after
  use and adds no background monitor. Turning on resumes the existing two-hour
  schedule with no immediate run, 300-second wall / 120-second CPU ceiling,
  half-core, one numeric thread, 2-GiB RSS and all native resource gates intact.
  Scheduled work checks the private pause marker before work and during child
  supervision, cleaning up the owned child session before unload. Battery
  power still defers admission; unplugging during work stops it at the next
  native power check. AWS paper trading continues independently. Explicit
  manual recovery has separate authorization and the same native guards.
  Focused validation passed 147 tests and 74 subtests, including actual child
  cancellation on owner pause and simulated power loss. No weather API or AWS
  mutation was used for switch verification. The older scheduled SIGSTOP
  permission failure remains a separate unresolved incident; this switch does
  not claim to repair it. See `docs/local_compute.md` for operation.
- **October 2 outage recovery (08:13 PDT snapshot):** a redundant local rollback
  snapshot plus journal growth exhausted disk space, interrupting forecasts,
  paper scans and publication. The local snapshot was deleted only after its
  entire checksum matched the retained encrypted off-host copy. Disposable
  cache/Pages output was cleared; no financial or weather history was deleted.
  Fourteen timers were restored, twenty-nine units passed integrity, both
  separate ledgers reconciled, twelve recovered final station-days settled
  twelve orders with zero mismatches, and all five fresh public hashes matched.
  No backend deployment, paid storage or retention change occurred. The full
  dated account and remaining truth/capacity gaps are retained in
  `docs/audits/2026-10-02-website-outage.md`.

- **Research performance and execution scaling (September 12, 17:50 PDT snapshot):**
  fresh public Strategy and signal files matched the 17:52 PDT publication hashes.
  Live Stability realized equity was $1,053.75; the economically separate
  Research ROI account was $1,029.87 after approximately $90.95 realized losses
  across September 11–12, an 8.11% drop from its reported account peak. Research
  marked equity was $1,024.06 with $132.76 open cost. Three Atlanta/Miami NO
  positions lost $97.94 before offsets. Thin conservative edge funded large
  positions; partial-exit dollar guards could forget earlier realized slices.
  The final local revision uses lower-bound quarter-Kelly within the existing
  $90 entry ceiling, reserves open/pending cost against the remaining $150 daily
  loss budget, and retains realized partial-exit losses across monitor processes.
  The initial uniform $30 containment proposal was never deployed and is
  superseded. Structural target taker quotes can exceed the generic 25-contract
  placeholder within observed depth and exact fee/risk checks; a bounded
  reservation-price fallback keeps otherwise valid maker opportunities. Existing
  edge, concentration, duplicate, queue, 15-minute expiry and promotion gates
  stay binding. No immediate fill increase is demonstrated by the fresh public
  sample; current exposure plus daily losses exhausts projected daily capacity.
  Stale historical analysis and per-account drawdown now warn; bootstrap and
  promotion inference resample whole calendar dates across cities. Account and
  daily-goal histories remain intact, with execution separately fingerprinted.
  Losses cannot be guaranteed away. The isolated current-main release passed
  2,928 Python 3.13 tests with eight skips, compilation and diff checks. Required
  GitHub checks and deployment are pending; the user requested deployment.
  Follow-up regressions cover shallow-book fee clips (415 focused passes).
  Initial CI passed both Python versions and Semgrep, but exposed a licensed UI
  installer rewriting the dependency lock. Version-preserving setup plus a
  manifest-drift guard now passes 86 local deployment tests and 178 web tests,
  build/lint/icons and bundle limits; actual licensing must pass final CI. SSH is unreachable and the
  AWS console needs owner sign-in. No production source, timer, account or live
  execution flag has changed. Reconcile/drain old pending research orders, use
  canonical backup/install gates, refresh full analysis from the verified
  snapshot, and verify accounts/publication/timers at cutover. See
  `docs/audits/2026-09-12-strategy-performance.md` for evidence and research.

- **Recruiter-facing repository refresh merged (September 9, 22:02 PDT snapshot):**
  PR #119 merged at `17023478a6ae4f85b62f743c0d3628f84795fedd`.
  `origin/main` now carries the exact September 8 deployed
  frontend commits without the unrelated WeatherKit/ML draft research. The root
  README leads with the end-to-end engineering problem, scope, evidence, safety
  boundary and a three-minute case study; the portfolio screenshot, package
  descriptions and social metadata match the current fifteen-city platform.
  The forecaster README now distinguishes the shared NWP/EMOS operational path
  from optional SFO research layers and no longer mixes separate MAE summaries
  or describes Google as an unconditional live primary input. The AI workflow
  document's test inventory is current. The public SPA and manifest were
  inspected at the timestamp above; publication was fresh with clean source
  provenance. Build, 178 frontend tests, icon determinism and lint passed (the
  same two Fast Refresh warnings remain). With network access available to the
  editable-install integration test, the full Python suite passed 2,843 tests
  with eight skips. Python compilation and diff checks passed. GitHub also
  exposed a critical MapLibre sanitizer advisory: the existing automated PR
  changed only `package.json`, leaving `bun.lock` on vulnerable 5.24.0. This
  branch updates both files to patched 6.4.1; a frozen install resolved 6.4.1,
  and the production build, 178 frontend tests, lint, icon check and the
  223.11 KiB JS / 18.83 KiB CSS initial bundle budgets passed afterward. No AWS
  source, timer, provider, paper account, trading policy, public artifact, or
  live-order setting changed. GitHub marked the critical alert fixed after the
  merge, and the incomplete manifest-only automated PR was closed as
  superseded. The new social metadata is not deployed until a later web
  release.

- **Frontend audit, menu follow-up, and SPA deployment completed (September 8, 22:05 PDT snapshot):**
  the closed ledger placed a 960px, twelve-column table inside a 333px phone
  viewport and duplicated HeroUI Pro's scroll container. Phones now show
  expandable records with visible P&L/outcomes; desktop has pinned columns,
  essential/detail views, and button/keyboard scrolling through one container.
  City breakdowns fold and mobile profile selectors are compact. Magic UI
  border sweeps and dot textures retain the gold instrument direction. The
  menu now floats over the same blur as search, animates in/out, uses a plain
  horizontal close line, and preserves modal keyboard/touch behavior. Overview
  immediate reveals previously started in their final state; finite staggered
  entrances now animate its cleaner introduction and forecast instrument.
  Reduced motion remains supported. Route focus waits for overlay exit and
  cancels if the user moves on. Build, 178 frontend tests, lint (two existing
  warnings), icon/diff checks, 29 initial ledger/page browser checks, and 31
  follow-up menu/overview checks across phone/tablet/desktop passed. Current
  initial assets are 223.09 KiB JS / 18.83 KiB CSS gzip. Five public JSON hashes
  matched the September 8, 21:32 PDT snapshot used in follow-up browser checks.
  The guarded `deploy_web_app.sh` build and sync completed, the operational
  publisher ran, and the public Pages shell returned HTTP 200 with the updated
  asset bundle. Desktop and iPhone production canaries loaded in 1.3s with no
  page or console errors; menu blur, focus containment/restoration, scroll lock,
  route heading focus, and the plain-line close control passed. No backend,
  account, trading, provider, or billing policy changed; production-health
  timestamps above remain unchanged. The deployed SPA source is the local
  frontend commit `34218cb20` (the deployed SPA code revision); see
  `docs/audits/2026-09-08-web-ui-audit.md`.

- **Publication recovered (September 4, 21:57 PDT snapshot):** backend source,
  public provenance and full Strategy analysis match clean merged PR #113,
  `2a6432e3bdb29fa1798a4b07e5f5396685b5245b`. The public manifest was published
  at 04:56:12 UTC, Strategy generated at 04:56:05 UTC, and full analysis at
  04:36:08 UTC. Five public JSON hashes and all 38 uploaded static app files
  matched. The live desktop/mobile pages showed no publication-behind alert.
  The frontend wording correction from PR #114 is also deployed, at
  `65fc162ac12964f2fe0053b7d1b55aae1beeba27`. Backend artifact provenance remains
  at PR #113 because its Python source and runtime settings did not change.
- **Runtime healthy:** all fourteen original timers are enabled and active,
  twenty-nine canonical units pass integrity, no unit is failed, maintenance is
  absent, and disk use is 42%. Automatic scan, monitor, settlement, forecast,
  Strategy and publication cycles completed successfully. The two fixed-capital
  paper ledgers reconcile. Live execution remains disabled and dry-run enabled.
- **Incident and recovery:** the earlier task left an ongoing backup verification
  and a paused host. The obsolete local coordinator was stopped before it could
  transfer concurrent edits. The inherited downloaded backup completed integrity
  and foreign-key checks; identity, checksum and explicit successful FK status
  were rechecked while writers remained continuously stopped. Recovery reused
  that protected snapshot and the original timer policy through the canonical
  install, unit, index, account, full-analysis and publication gates. The
  temporary snapshot was removed before producer restoration. An extra staging
  assertion initially rejected tracked fallback JSON; the disposable build was
  stripped of those six runtime paths and verified before publication resumed.
- **Deployed fixes:** NWP lead batching reduces the normal daily HTTP request
  count from 240 to 120 with unchanged returned forecast values; exit reporting
  requires evidenced causes and keeps partial expiry open; Strategy freshness
  uses its own generation clock. Deploy source guards reject persistent checkout
  changes after long backup/transfer work, and interruption recovery initializes
  its watchdog policy before use. Future backup runs retain full downloaded
  verification while avoiding the duplicate pre-upload scan; FK command errors
  now fail closed.
- **Validation:** merged CI passed 2,842 Python tests with nine skipped on both
  Python 3.12 and 3.13, plus 172 frontend tests. Earlier local Python verification
  passed 2,837 tests with eight skipped in UTC and Pacific before the final six
  backup tests; the final targeted backup/deploy run passed 175 tests. Build,
  lint (two existing Fast Refresh warnings), browser bundle budgets and desktop/
  390px mobile behavior checks passed.
- **Final frontend deployment:** the wording correction passed 172 frontend
  tests, build/lint, independent review and the CI matrices. It was uploaded and
  hash-verified in a separate static directory before a short publication pause.
  The two publication jobs and any in-flight scheduler repair were drained, the
  app directory was switched with rollback retained, and fresh Strategy/operational
  data plus every public static file were verified before timer restoration and
  maintenance release. Desktop/mobile DOM checks confirmed accurate methodology,
  no publication-behind alert and no horizontal overflow. No forecast, trading,
  provider, billing or account policy changed in this frontend deployment.
- **Measured research:** a fresh AWS export and independent review support a
  small exploratory CRPS improvement: 1.125% across 2,658 paired forecasts,
  with only 0.011°F MAE improvement and a Philadelphia lead-two regression.
  This reconstructed fixed-lead experiment is not proven deployed accuracy,
  execution replay or higher profitability. See `docs/research/2026-09-04-crps-pilot.md`.
- **Use existing resources first:** AIFS is already in the eight serving models.
  Google and WeatherKit caches do not enter EMOS; Google shadow helpers have no
  scheduled caller. Do not disable the whole main forecaster/Google unit: it also
  runs all-city EMOS. Existing decision/context/forecast archives retain served
  distributions for offline recalibration, but not named live NWP member highs.
  Add only missing per-vintage evidence, and run heavy comparisons locally.
- **Remaining evidence gaps:** isolate posterior sizing by account/policy era and
  dependent fills; establish actual exit-quote age; preserve hourly completeness
  and provider availability. Source mixing and unseen-member bugs are latent
  in the inspected production sample, not established causes of low trading
  frequency. Existing archive rollups lack full account/policy lineage and the
  nightly full-table archive omits two maker-execution tables used by replay;
  these must be included before claiming off-host replay equivalence.
- **Account boundary and safety:** Live Stability and Research ROI are separate
  paper accounts, each started with $1,000. Their 21:57 PDT published equity was
  $1,052.23 and $1,078.97 respectively; never combine these into one bankroll.
  Only Live Stability contributes to readiness. Retention stays archive-only;
  alert webhook is unconfigured; unlimited CPU credits remain an owner-only AWS
  decision. Keep edge, loss, exposure, calibration and liquidity gates binding.

## Historical incident briefs (dated snapshots)

The former long opening brief is preserved below for continuity. Later entries
and the current brief supersede older state claims; none is a live status check.

- **SEPTEMBER AUDIT INCIDENT STABILIZED; EXACT FULL DEPLOY PENDING
  (2026-09-04):** the 30.6 GB paper journal had outgrown the deploy backup gate,
  the five-minute Pages publisher was repeatedly fetching full history, and the
  host was CPU-credit throttled. Controlled emergency installation switched the
  publisher to shallow fetches, moved it to an offset ten-minute cadence, gave
  scan/monitor priority over publication/Strategy Lab, lengthened artifact-lock
  waits, and added bounded Pages retry with inner-error propagation. A failure
  alert URL is still not configured because no real webhook was available; do
  not invent one. Enabling unlimited EC2 CPU credits remains an owner-only AWS
  action.

  A supervised retention run stopped every captured writer, verified archive
  coverage and foreign keys, and kept S3-verified recovery artifacts before any
  deletion. The original implementation then exposed a production-scale defect:
  every 5,000-row dedup batch rescanned roughly the whole journal and hit its
  one-hour timeout after freeing only tens of megabytes. The replacement
  materializes candidate IDs once, then performs durable primary-key batches.
  It removed 2,421,829 redundant decision rows, 2,546 old rejected decisions,
  175,107 contexts, 415,458 probability rows, 116,152 monitor rows, and 66,413
  orphan rows from each forecast/market parent table; approved rows were never
  deleted. `VACUUM INTO` produced a 17,946,406,912-byte candidate, whose full
  integrity, foreign keys, and per-table row counts passed before atomic swap.
  WAL mode was restored, `ANALYZE` completed, targeted statistics integrity and
  foreign keys passed, and a full paper scan passed before the 29 GB rollback
  file was removed. The scan added normal new rows, leaving the journal at
  17,953,009,664 bytes and the root filesystem at 42% used. Scheduled live-DB
  deletion remains safe-off until writer quiescence can be automated; the
  one-time cleanup is recoverable from verified archives and backup storage.

  Local remediation fixes also correct multi-city CLI settlement truth in CLV,
  persisted directional budget accounting, arbitrage/account and joint-resize
  exposure enforcement, narrow research-entry rejection handling, fee rounding,
  per-profile exit model reads, target-day EMOS sigma, city-clock lead days,
  the wrong-sided edge-reversal exit, a research-only five-point take-profit
  margin, and the same-day model heartbeat. A behavior-version input now rotates
  strategy fingerprints explicitly rather than blending policy eras. Dashboard
  publication freshness uses `published_at`, deploy-time readiness is labeled as
  such, and cached analytics show their cutoff. No risk floor was loosened and
  Live Stability remains economically separate from Research ROI. Final local
  verification passed **2,806 Python tests with 8 skipped** in both UTC and
  America/Los_Angeles, **170 frontend tests**, lint (two pre-existing Fast
  Refresh warnings), and the production SPA build. Exact clean landing, full
  deployment, public verification, and the final provenance update remain.

- **THIN-LIQUIDITY PAPER RETUNE DEPLOYED; SAFETY GATES STILL DETERMINE
  FREQUENCY (2026-08-28, PRs #105 and #107):** clean runtime and public
  provenance now match `f617b200c06216322bacc75f1b7560a90794028d`. Production
  evidence for August 23--27 separated the two economically independent paper
  accounts: Live Stability had zero new roots because no signals passed its
  existing policy, while Research ROI submitted thirteen roots, only four
  received any fill, and 27.66 of 1,610 requested contracts filled. The
  deployed execution retune gives both paper profiles a `$1` executable-
  notional floor and lets the Research ROI target sleeve take a whole-contract
  partial slice of displayed ask depth only when its exact-fee non-negative
  point and LCB edge floors still pass. Signal, forecast-spread, favorite-band,
  liquidity, exposure, loss, drawdown, and entry-edge controls are unchanged.

  The first deployment attempt was deliberately interrupted before source
  installation when a verified database snapshot temporarily raised disk use
  to 95%, above the host's 85% runtime ceiling. Its incomplete local snapshot
  was removed, the exact fourteen captured timers were restored, maintenance
  was released, and scheduler health passed without changing the live database,
  ledgers, orders, execution flags, or public artifacts. Root cause was deploy
  ordering: the large snapshot remained present while producers and freshness
  health were restored even though historical Strategy analysis was its final
  consumer. PR #107 moved analysis and exact snapshot removal ahead of all
  producer restoration and freshness validation.

  The retry created an off-host backup and re-verified its checksum, full SQLite
  integrity, and foreign keys after download. Source and twenty-nine canonical
  units installed cleanly; both fixed-capital paper ledgers reconciled; full
  Strategy analysis completed from the immutable snapshot; the snapshot was
  removed before runtime restoration; disk returned to 56% with about 28 GiB
  available; maintenance is absent; all fourteen timers are enabled and active;
  no unit is failed; and explicit scheduler health passes. Public publication
  at 07:01 UTC and Strategy analysis at 06:55 UTC carry the exact clean deployed
  revision. Local validation passed with **2,796 tests, 8 skipped**; the PR and
  post-merge Python 3.12, Python 3.13, and web verification matrices passed.

  Natural post-deploy scan and monitor cycles both completed successfully. The
  scan wrote 336 Live Stability and 360 Research ROI decision rows. Live had
  zero signal approvals. Research had 194 signal approvals but zero final entry
  approvals because every one failed the unchanged non-negative point and
  after-fee LCB edge rule; no new order was manufactured to inflate frequency.
  Thus the execution bottleneck is fixed for the next qualifying thin-depth
  opportunity, but zero Live Stability trades can still be the correct safety
  outcome. Live execution remains disabled, dry-run remains enabled, and no
  authenticated order client exists.

- **THIN-LIQUIDITY TRADE-CAPTURE RETUNE VALIDATED LOCALLY; NOT DEPLOYED
  (2026-08-22):** a fresh read-only runtime check found the deployed checkout
  still clean on `c82a67e0fb0a138ce42b86f22fbff6282590718f`, with no failed
  units and paper-only artifacts generated around 05:05 UTC. This was not a
  complete production re-verification, so the production-verification timestamp
  above remains 2026-08-16. Live Stability held `$1,051.40` realized equity but
  opened no new positions from August 17 through August 22; its only August 16
  root closed `+$0.84`. Research ROI held `$1,084.16`, opened nine positions
  from August 16 through August 22, and had achieved its `$50/day` research KPI
  on only 1 of 23 observed days. These are economically separate paper accounts
  and the figures must never be combined into one bankroll.

  The root execution bottleneck was displayed liquidity and the maker fill
  path, not unused capital or a missing risk exception. The existing live
  frequency diagnostic was also semantically wrong: it called 407 rescored
  candidate approvals over 45 independent days "trades" even though actual
  recent live orders were zero. Local code now labels that diagnostic as
  candidate approvals, never executed trades. For the paper profiles, an
  evidence-selected `$1` executable-notional floor replaces the historical `$5`
  floor while the frozen/default configuration retains `$5`. The Research ROI
  target sleeve may take a whole-contract partial slice of the displayed ask
  when exact taker fees and its non-negative point/LCB edge floors still pass;
  insufficient or invalid depth keeps the prior maker path. Signal approval,
  favorite-band, source-spread, after-fee lower-bound edge, position, account,
  city, region, aggregate exposure, daily-loss, and drawdown controls are
  unchanged.

  Point-in-time settlement replay over the captured depth window supported the
  narrow change but did not prove profitability. The capped Live replay moved
  from 62 fills at the `$5` floor to 84 at `$1` (`+35%`), with modeled outcomes
  moving from 57-5 and `+$12.48` to 79-5 and `+$17.73`; its day-clustered 95%
  P&L interval still crossed zero (`-$2.54` to `+$3.35` per day). Research ROI's
  `$1` partial-cross hybrid modeled 85 fills versus 54 maker-only fills, with
  `+$250.53` versus `+$156.97` and a less-negative worst day (`-$44.93` versus
  `-$69.97`); its daily interval also crossed zero (`-$2.08` to `+$27.82`).
  Longer maker TTL, deeper-price crossing, and same-day entry were rejected by
  the evidence rather than used to manufacture volume. Validation passed with
  **2,795 tests passed, 8 skipped**, plus a clean diff check. No production
  source, service, timer, database, ledger, order, execution flag, or public
  artifact was changed. Deployment remains a separate audited operation.

- **PAPER-READINESS HARDENING DEPLOYED; LIVE TRADING REMAINS IMPOSSIBLE
  (2026-08-16, PR #96):** runtime and public SPA revision
  `c82a67e0fb0a138ce42b86f22fbff6282590718f` are deployed with clean source
  provenance. The deploy created an off-host encrypted database backup, then
  downloaded and re-verified its checksum, full SQLite integrity, and foreign
  keys before installing source. Both complete integrity scans took roughly an
  hour on this I/O-constrained host, and the immutable-snapshot Strategy Lab
  refresh added about eighteen minutes. This is slow but produced a tested
  rollback image; redesign deploy-time verification only with equivalent
  recovery proof. A first SPA attempt from a clean public dependency install
  failed locally before publication because the registry HeroUI Pro stub omits
  authenticated subpath modules. Rebuilding with the documented authenticated
  Mac toolchain passed and the current asset is public.

  Production now has fourteen active canonical timers, twenty-nine units with
  no drift or daemon-reload debt, zero failed units, no maintenance marker, and
  a successful scheduler watchdog. The full analysis cache and private evidence
  were regenerated from the verified immutable snapshot, then the public
  artifact was rebuilt and matched its exact manifest. During the retention
  canary, five monitor and two scan activations started and completed normally.
  Disk use was 45% with about 34 GiB available; the paper database was about
  18.4 GB.

  The scheduled retention service now defaults to archive-only and its canary
  succeeded: archive coverage and foreign keys passed, the wrapper emitted the
  expected `DEGRADED` no-delete diagnostic, and no live-database prune ran. It
  removed only old local archive partitions whose uploaded copies were verified;
  those partitions remain recoverable off-host. The canary used about 2m09s CPU,
  peaked at 2.5 GB memory with no swap, and cleared the five-day failed-unit
  marker. Live-journal rows were not deleted, so database growth remains an
  explicit operational risk. Keep disk monitoring active and use
  `quiesced-delete` only under supervised writer shutdown; never leave that mode
  enabled for the timer.

  Future-live limits now resolve from a configured risk bankroll: current
  defaults are $1,000 capital, 1% per order ($10), 2% daily loss ($20), and 5%
  total pilot loss ($50). The host migrated only the historical exact
  $50/$20/$10 defaults. Live remains `enabled=0` and `dry_run=1`, and the code
  still has no authenticated write client. Fresh strict readiness is
  `REPLAY_REQUIRED`, **4/12 checks, 43.6%, four complete post-boundary settlement
  days**. The older 8/12 and seventeen-day available-case result is superseded
  and must not be quoted as current evidence. The economically separate Live
  Stability and Research ROI paper ledgers reconciled during installation and
  must never be combined.

- **SCHEDULED LIVE-JOURNAL DELETION DEFERRED SAFE-OFF LOCALLY; NOT DEPLOYED
  (2026-08-15):** the retention wrapper now defaults to
  `SFO_PRUNE_MODE=archive-only`, including on established hosts whose preserved
  environment does not yet contain the key. Nightly archive export, feature
  rollup, optional upload, exact archive gate, foreign-key audit, and
  upload-backed archive cleanup still run, but the wrapper skips `paper-prune`,
  emits explicit `DEGRADED` diagnostics, and exits successfully so it does not
  take the long live-database write lock or repeatedly fail the unit. Unknown
  mode values fail closed to the same no-delete behavior. The only retained
  opt-in is the exact `quiesced-delete` mode for an operator-supervised run
  after all journal writers are stopped; restore archive-only before timers
  resume. This deliberately allows the live SQLite journal to grow. The disk
  watchdog remains the safety alarm (85% default ceiling) but does not delete
  data, and deletion alone makes pages reusable without shrinking the file;
  filesystem reclamation still requires the separately quiesced compaction
  workflow. Focused validation: **122 retention/deployment tests passed**,
  changed shell syntax passed, and the diff check passed. No production timer,
  service, database, ledger, order, or live-trading flag was changed.

- **REAL-MONEY READINESS AUDIT: NO-GO; LOCAL EVIDENCE HARDENING IS NOT DEPLOYED
  (2026-08-15):** WeatherEdge has more than two months of project/paper journal
  history, but the two current comparable paper ledgers have not each run for a
  month. Live Stability began July 26 (about 20 days at this snapshot) and
  Research ROI began August 1 (about 15 days). Live Stability held $1,047.81
  realized equity, four open positions, no pending requests, and $1,048.11
  marked equity. Research ROI held $1,002.78 realized equity, ten open
  positions, one $89.88 pending reservation, and $1,021.93 marked equity.
  These remain economically separate simulated ledgers and must never be added
  into one bankroll or described as customer funds.

  Production was clean and paper-only on `10b4844...`; all fourteen canonical
  timers were enabled and active, twenty-nine canonical units matched their
  templates, and the natural scheduler, forecast freshness, publication, and
  disk checks passed. The only failed unit was retention pruning. The August
  11--15 jobs each completed archive/upload/gate/foreign-key work and then hit
  the one-hour prune timeout. On the two directly inspected incidents this
  displaced 58 monitor/scan ticks in total. The database was about 17 GiB
  (whole volume about 18.25 GiB), disk use was 45%, and core financial-table
  quick checks plus the natural foreign-key audit passed. A whole-file forecast
  database quick check was stopped after 30 seconds, so full-file integrity is
  unproven, not known bad. The probable prune causes are a non-enforced
  per-batch deadline, a poor competing SQLite plan under stale statistics, and
  insufficient phase instrumentation; do not mask this with a larger service
  timeout.

  The fresh public wrapper still reported `REPLAY_REQUIRED` (8/12, 17/30 days,
  0.210 calibration gap versus the 0.100 ceiling), but its inner analysis was
  generated August 11 and was about five days old. The watchdog checked only
  the fresh wrapper timestamp, so those numbers are a stale snapshot rather
  than current readiness proof. The prior replay also mixed policy eras and
  calculated economics from partially observed target days: only six dates
  were wholly qualified while favorable P&L/CI metrics used seventeen. Local
  code now fails stale inner analysis closed, qualifies whole weather days,
  requires exact per-series policy fingerprints, rejects mixed eras, and
  explicitly blocks promotion because those fingerprints still omit immutable
  model/source/training/calibration lineage. A recurring full-analysis producer
  does not yet exist, so the new 36-hour freshness gate will eventually become
  `ANALYSIS_STALE` until that producer is added.

  Local, undeployed hardening also corrected observation-versus-final settlement
  authority, future-dated forecast acceptance, multi-city failure propagation,
  all-skip false success, NO-side bound math, live-ledger scoping, seven-day P&L
  window inconsistencies, private-key hygiene, invalid live intent/aggregate
  batch risk, zero-depth taker fills, and maker TTL/tape reconciliation. Maker
  expiry now reconciles before cancellation, retains a five-minute ingestion
  grace and per-ticker watermark, rejects malformed/wrong-ticker/out-of-window
  payloads, preserves coverage through settlement/partial close, and replays
  late pre-TTL tape. The fixed five-minute grace is provisional: production lag
  telemetry and periodic terminal-ticker backfill are still required before its
  zero-fill evidence can support real money. A maker root closed directly after
  a partial fill also has no durable post-close reconciliation queue today; the
  stricter restatement correctly excludes it instead of inventing completeness.

  Real-money execution remains structurally unavailable. There is no signed
  authenticated client, persisted client/exchange/fill ID state machine,
  timeout-after-accept recovery, restart reconciliation, private user stream,
  exchange-authoritative balance/position/settlement comparison, atomic
  pending-risk reservation, sticky kill/cancel-all path, credential-isolated
  executor, canary/deploy/incident runbook, or send-time quote/market/clock/
  tick/depth revalidation. The valid enabled + non-dry `PILOT_READY` test still
  stops at `authenticated live order client is not implemented`. Do not add an
  API key or enable production writes until the demo fault/chaos suite,
  reconciliation, kill drills, current-policy complete-day evidence, model
  lineage, calibration, and operational blockers all pass.

  The undeployed future-live policy no longer embeds one universal $50 ceiling.
  Its defaults now resolve from a deliberately isolated $1,000 risk bankroll:
  1% per order ($10), 2% daily loss ($20), and 5% total pilot loss ($50).
  Capital and percentages are operator-configurable, explicit dollar overrides
  remain backward compatible, contradictory/nonfinite/blank configuration
  fails closed, and the guarded host migration changes only the historical
  exact $50/$20/$10 defaults. These controls do not enable live execution.

  Fresh local verification after the audit: **2,721 Python tests passed, 8
  skipped**; **166 frontend tests passed across 38 files**; the production SPA
  build, Python compilation, changed-shell syntax, and diff checks passed.
  Frontend lint exited successfully with two pre-existing Fast Refresh warnings
  in `CityGrid.tsx`. No production service, timer, database, order, ledger,
  credential, execution flag, or policy was mutated, and these local changes
  were not deployed.

- **APPLE WEATHERKIT SOURCE DEPLOYED AND ACTIVE AT ZERO TRADING WEIGHT
  (2026-08-10, PR #93):** runtime revision
  `10b4844dd28e1008789dab5846b67e07bfeabc0c` now runs the WeatherKit REST
  source for all fifteen settlement stations at four fixed UTC vintages. One
  bundled hourly+daily call per station per vintage is 60 scheduled calls/day.
  The first manual production refresh and the next natural timer refresh each
  completed 15/15 cities with zero failures. The independent ten-minute purge
  also passed. Fourteen total canonical timers are enabled and active (thirteen
  application timers plus the scheduler watchdog), zero units are failed, and
  scheduler/publication health passed after activation. Live execution remains
  disabled and the two paper accounts remain economically separate.

  Authentication is ES256 in memory; requests refuse redirects; each city
  fails independently; and settlement highs require 24 unique hourly forecasts
  in the registry's exact fixed-standard climate window. Production held 30
  complete, unexpired station-day rows across all fifteen cities in a private
  mode-0600 tmpfs cache after activation. The source key is outside the source
  tree, and a production audit found no key file in deployed source and no
  credential identifiers, private-key location, tokens, or Apple temperatures
  in service journals. No Apple table exists in `weather.db`.

  Apple values do **not** enter `weather.db`, `nwp_model_forecasts`, EMOS
  fitting, training archives, paper-decision snapshots, public JSON, or logs.
  Live trading weight remains exactly zero, so activation cannot alter forecast
  probabilities, risk gates, size, or paper decisions. This is a live source,
  not evidence that Apple improves the model. Under the current Apple Developer
  Program License Agreement Attachment 8 storage restrictions, Apple-only
  forecast vintages/residuals are not durably archived; historical evaluation
  and any nonzero weight remain deferred until Apple provides written
  clarification or qualified counsel approves a compliant evidence design.

  Local evidence before merge: **2,623 tests passed, 8 skipped**; Python 3.12,
  Python 3.13, and Web CI passed; production lock resolution, shell syntax,
  compilation, and diff checks passed. Deployment used the full quiesced,
  encrypted off-host backup gate: upload, independent download, checksum,
  SQLite integrity, foreign keys, unit integrity, account cutover, exact source
  provenance, public-manifest parity, and the bounded full Strategy analysis
  refresh all passed before maintenance mode cleared.

- **PRE-DEPLOY NIGHTLY FAILURES CAPTURED; ROOT CAUSES REMAIN OPEN
  (2026-08-10):** fresh production preflight found two failed historical
  oneshots before WeatherKit deployment. The dataset job failed after IEM ASOS
  returned a second consecutive HTTP 503; its other configured sources
  completed. The retention job archived and uploaded its day, passed its archive
  gate and foreign-key audit, then exceeded its existing one-hour service
  deadline during pruning. Their failed-state markers were cleared only after
  preserving the evidence so the independent deployment health gate could run;
  neither job, timer, threshold, or retention policy was changed in this
  WeatherKit task. Both timers remain enabled. Revalidate their next natural
  runs and treat recurrence as a separate production incident; do not describe
  the underlying causes as fixed merely because final post-deploy health showed
  zero failed units.

- **TRANSIENT PUBLIC-MANIFEST HTTP 503 DURING FINAL AUDIT; RECOVERED WITHOUT
  CODE OR POLICY CHANGE (2026-08-10):** scheduler health passed immediately
  after deployment, then one later manual audit failed solely because the
  public Pages manifest returned HTTP 503. Unit/timer integrity, local
  artifacts, forecast freshness, disk, source provenance, Apple refresh, and
  paper-only safety were otherwise healthy. The same public manifest then
  returned HTTP 200 on three workstation and three AWS probes, and the
  unchanged scheduler service passed on rerun with zero failed units. This is
  evidence of transient upstream publication availability, not a WeatherKit or
  source-deploy defect. No retry threshold or watchdog behavior changed in this
  task; treat recurrence as a separate reliability issue rather than claiming
  it was permanently fixed.

- **RESEARCH ROI V6 NEAR-5% PAPER DAY AUDITED; POLICY HELD STEADY
  (2026-08-05 intraday snapshot):** the economically isolated Research ROI v6
  ledger realized **+$44.5025** on Aug 5 Pacific time: 4.45025% of the fixed
  original $1,000 reference and $5.4975 short of the $50 paper-research
  objective. The public objective correctly remained a miss. Seven logical
  decisions resolved 7-0 on $181.59 of entry capital; realized equity reached
  $1,038.2389, or +$38.2389 lifetime v6 P&L. At the 15:08 PDT publication
  snapshot there were four separately marked open positions ($10.49 cost basis,
  about +$0.99 unrealized) and two pending maker reservations. These figures
  belong only to Research ROI and must not be added to Live Stability as though
  they were one bankroll.

  Houston's Aug 5 94–95 °F NO position supplied +$35.6927, or 80.20% of the
  day. v6 requested 147 contracts at $0.61 and public tape partially filled
  94.1; the position closed at a $0.99 displayed bid ($0.989306 net) after first
  falling to roughly -$33.29 / -58% marked P&L. The normal NO stop fired, but
  the existing fresh-model veto retained it while model support remained above
  entry; the loss stayed just inside the unconditional -60% catastrophic floor.
  Six Aug 4 targets contributed the other +$8.8098 when official settlements
  booked on Aug 5. This is resolution-date P&L from earlier admissions, not a
  cohort opened on Aug 5.

  Fixed-placement replay shows why v6 helped without authorizing more size: the
  same Houston tape would have filled 49 v4 contracts, 73 v5 contracts, and 94.1
  of v6's 147 request; requests above v6 still cap at 94.1. Only 2 of 18 audited
  positive-fill v6 trade-through requests were full (11.1%). The six-day v6
  bootstrap interval remains -$6.7367 to +$23.5259/day and the $50 objective has
  been hit on 0/6 days. Action: preserve the exact v6 gates, cap geometry,
  five-minute scan, 15-minute maker-request lifetime, two-minute monitor,
  model-fair-value take-profit, fresh-model veto, and hard floor. Do not activate
  v7 or loosen any safety control from this concentrated observation. Full
  evidence and the prospective replication protocol are in
  [`docs/RESEARCH-ROI-V6-2026-08-05.md`](RESEARCH-ROI-V6-2026-08-05.md).

  Read-only production checks at 15:03 PDT found zero failed units, all 12
  canonical timers enabled and active, no runtime-unit drift, 58% disk use, and
  clean source provenance at the revision above. Live execution remained
  disabled and dry-run remained enabled. This audit made no policy, service,
  order, ledger, deployment, or other production mutation.

- **RECRUITER-SITE DESIGN DEPLOYED (2026-08-05, PR #84):** the React SPA from
  merge `1356a73beedef927d6227ab389acfad69ada66a2` was published with the
  web-only deploy path. The AWS Python/runtime source deliberately remains on
  `2c7a4b25948a6bccd38d506ea27db27f0bbcf2d9`; the user explicitly narrowed
  this release to the design after the full runtime backup proved slow. The
  runtime publisher changes in PR #84 therefore remain pending a later full,
  backup-gated runtime sync.

  A full sync was started, then canceled during its verified database-backup
  gate at the user's direction. The orphaned upload and its exact temporary
  local snapshot were removed; no source or schema transfer had begun. Recovery
  cleared the deployment-maintenance marker, restored all 12 previously enabled
  timers, restarted publication producers, and returned the host to zero failed
  units with no backup process remaining. Live execution stayed disabled and
  the runtime remained paper-only throughout.

  Live production canaries at 390x844 and 1440x1000 verified zero horizontal
  overflow, four featured archive tabs, exactly one selected evidence panel,
  preserved open and closed position sections, and omission of the zero-trade
  v2 archive. The Strategy Lab loaded without an error on the public URL.

  Strategy Lab keeps the publication-stamped dossier and economically separate
  Live Stability / Research ROI paper workbenches, including the open, pending,
  and closed positions the owner wanted to preserve. Research lineage is now a
  compact four-era experiment switchboard: four selector cards show the exact
  attributed P&L and resolved sample at a glance, while only the selected era
  opens into its dated graph, evidence window, W-L/ROI metrics, accounting
  boundary, and daily table. Zero-trade v2, execution-only motion, and generic
  non-comparable archives stay queryable in the public artifact but are omitted
  from the recruiter view; the two-trade v5 scale probe appears only in the
  compact policy-decision ribbon. Arrow/Home/End keyboard navigation and one
  labelled tabpanel were verified. At 390x844 the lineage fell from about 5,655
  px to 1,951 px (-65%) and the full page from 16,229 px to 12,453 px, with zero
  horizontal overflow. At 1440x1000 the lineage fell from about 3,051 px to
  1,178 px (-61%) and the full page from 9,365 px to 7,519 px.

  A fresh local/AWS/public copy audit also removed unsupported or stale claims
  across all routes: current coverage is 15 cities / 8 NWP members; the current
  scheduled paper scan is five-minute while historical dedupe copy is
  cadence-neutral; SFO is blend-capable but currently serves the EMOS
  operational fallback; LSTM diagnostics are SFO residual-calibration evidence,
  optional external inputs are conditional, and overview skill metrics are
  explicitly SFO-scoped. Read-only daily-report eligibility is no longer
  described as an order placement, five-minute publications are no longer
  called real-time, calibration warnings are surfaced, and the readiness panel
  states that authenticated real-money execution is not implemented. Frontend
  presentation normalizes older runtime labels such as `Research ROI · 5% daily
  KPI` without altering the raw audit artifact.

  The current AWS/public audit used Strategy schema v3 at
  `2026-08-05T21:55:44Z` and city coverage at `2026-08-05T21:57:37Z`. Live
  Stability reported `$1,032.50` realized paper balance, `+$32.50` all-time
  realized P&L, 53 resolved (47-6), and two open positions. Research ROI v6
  reported `$1,038.24`, `+$38.24`, 32 resolved (23-9), and four open positions.
  The active policy remained `research-target-roi-v6`; readiness remained 5/12
  with replay required; live orders were disabled. These are two economically
  separate paper accounts, not one bankroll or combined return.

  Verification: production build passed; 164/164 frontend tests and 2,554/2,554
  Python tests passed (8 environment-dependent skips); lint, icon determinism,
  diff checks, and browser-observed bundle budgets passed. Browser checks
  covered 390 px mobile and desktop Strategy Lab layouts with zero page
  overflow, four archive tabs, one selected evidence panel, and preserved open
  and closed position sections. The
  publisher now emits cadence-neutral dedupe copy, current profile labels,
  conditional SFO-method wording, and exact archived-account snapshots for
  v3/v4/v5; these publisher changes take effect only after a later deployment.
  The 2026-08-05 pre-deploy audit also verified zero failed units, all 12 timers
  enabled and active, paper-only mode, live execution disabled, dry-run enabled,
  and exact source/manifest provenance at the clean `main` revision above. No
  The publisher/backend portion described above was not deployed in this
  web-only release; only the reviewed SPA bundle was published.

- **Retention timeout and disk-preflight blocker RESOLVED (2026-07-27; current
  health reconfirmed 2026-08-05):** PR #73 replaced the unbounded retention
  query shape with indexed, bounded work, preserved the rejected-arm evidence,
  and added safe offline compaction without raising the 30-minute timeout.
  The first production repair deleted the queued stale population while leaving
  approved rows untouched and reduced the database from about 10.86 GB to 9.61
  GB. The current deployed revision contains that fix. On Aug 5 the prune unit
  was not failed, the canonical timer set was healthy, and disk use was 58%.
  Remaining maintenance debt: the archive coverage gaps and the day loop noted
  in the modeling audit should still be bounded before they become growth
  problems again; they are not current blockers.
- **Ladder-depth capture is present in the current runtime:** PR #71
  (`7de41a89`) is an ancestor of the deployed revision. It remains best-effort,
  observation-only evidence; never treat ladder depth as proof that a resting
  maker request filled. Public trade-through tape and the canonical allocation
  ledger remain the fill authority.
- **Execution-bar alignment (2026-07-27, PR #69, runtime revision
  `b5ae442b22d37ac6ad831db02e7c50a5309a47fc`):** the 07-26 capture release was
  a near-no-op in production. On 07-26/27 the live book recorded 23 approved
  candidates and placed ZERO orders: every one had a one-tick spread and an
  after-fee lower-bound edge of 0.002-0.007, while the execution layer still
  demanded the 0.02 MAKER reservation margin. Two fixes: a natural cross
  (bid+1 already at the ask) now routes through the taker path instead of
  being judged against a margin that exists to cover adverse selection on a
  RESTING quote, and the live crossing bar is now the approval gate's own
  floor (non-negative after-fee edge against the modelled lower bound).
  Measured on settled outcomes with the repo's canonical
  `settlement_truth` rule -- which reproduces the engine's realized P&L on
  283/283 settled orders with zero mismatches -- the change moves live from
  58 positions / 87.9% win / $1.33 per day (day-clustered 95% CI
  -$0.41..+$3.14) to 144 positions / 92.4% win / $3.22 per day (CI
  +$0.27..+$5.94). No decision or safety gate moved.

- **MEASURED CEILING -- read before promising a daily number.** A 36-agent
  adversarially-verified analysis over the full decision journal established
  that the binding constraint is DISPLAYED LIQUIDITY, not the model, the
  gates, sizing, or exits. Median `recommended_contracts` is 88 against a
  median displayed ask of 5, and **97.4% of live approved candidates are
  depth-bound**. At recommended Kelly size the approved population was worth
  ~$41/day; capped at the depth actually shown it is ~$5/day. Peak daily
  capital deployed was $76 of a $180 budget (42%) -- the book is
  liquidity-starved, not capital- or gate-starved. Best case with three
  entries per market/side and perfect capture is $9.29/day; a realistic
  post-change run rate is **$4-6/day, with $10 days on roughly the 40% of
  days when depth is generous**. **$10/day is not reachable as a sustained
  average on this liquidity, and Research ROI's $50/day is roughly 3x above
  its measured ceiling (~$18.60/day even granted live-like caps).** Closing
  the gap needs more markets or deeper books, not looser gates.

- **What was measured and REJECTED** (do not re-propose without new
  evidence): loosening any rejection bucket -- every one loses money on
  settled outcomes (sleeve edge/LCB -$0.028/-$0.032 per contract, source
  spread -$0.047 and monotonically worse with spread, the 1c/2c tail rule
  0/34 wins, model/market gap -$0.024); the live `edge_lcb >= 0` floor's
  marginal population is a null (n=28, -$0.0019/contract, t=-0.03); the
  same-day `min_lead_days=1` block (research same-day is ~6x worse than
  next-day, and all 7 signal-approved blocked live candidates had zero
  displayed depth, so $0.00 was forgone); per-city selection (permutation
  test p=0.538 live, p=0.958 research); narrowing or widening the 0.70-0.97
  favorite band; banking profits earlier (every variant loses at every
  level); raising position caps (buys ~$1/day while the worst position grows
  to 201% of the daily-loss breaker, and inflates the bucket with the LOWEST
  settled ROI); and a research policy v4 with live-like caps (order coverage
  of approved candidates is already 100%, so it cannot add a filled
  contract).

- **Position accumulation was measured, not assumed.** Allowing 2/3/5 lots
  per market-side lifts live to $3.55/$5.27/$6.67 per day but pushes the
  day-clustered CI lower bound to -$1.00/-$0.20/+$1.09 and the worst day
  from -$13.30 to -$20.09 (the 2% daily-loss breaker), while capital
  efficiency falls. It also requires relaxing the side-agnostic
  `has_active_paper_entry` guard, which additionally prevents holding YES and
  NO on the same market. Deferred as the highest-EV candidate for a future
  walk-forward, not shipped.

- **Highest-value next step is instrumentation, not tuning.** Only
  top-of-book depth is persisted, so whether walking one or two ticks deeper
  into the ladder would lift the ceiling is currently UNANSWERABLE. Record
  the top ~3 ladder levels per side plus a per-attempt fill record (quoted
  price, mode, filled/expired, depth visible at attempt), mindful that
  `decision_snapshots` is already the table under retention pressure. Then
  hold live behavior steady for a ~30-day window: the capture release has
  only one day of evidence (07-26 filled 3 of 7 placements, 43%, against a
  15.6% baseline of 26/167 over 07-18..07-25).

- **A methodology warning that invalidated an early pass.** `decision_snapshots`
  recording changed TWICE inside retention: research began recording the FULL
  ladder on 07-19 (~60k rows/day) and live on 07-24 (43 -> 64,872 rows). Any
  approval-RATE comparison across that boundary is a denominator artifact.
  Use `approved`/`signal_approved` counts and de-duplicate to DISTINCT
  (target_date, market_ticker, side). Live distinct approved opportunities
  per day: 20, 18, 15, 21, 8, 4, 8, 4, 8, 3 (07-18..07-27).

- **Execution-capture release (2026-07-26 evening):** PRs #66 and #67 are
  merged and deployed at runtime revision
  `5f5dc1e05e0a40524042710c9943f1290a02d2be`. July's tightening favorite
  books (displayed ask depth 21 -> 4-6 contracts, spreads 3.6c -> 1.5-1.9c)
  had starved maker-only entries: live maker quotes filled under 20% (46/49
  expired 07-18; 0/3 on 07-22) and live realized P&L fell from ~$10/day to
  ~$0 while approved candidates carried positive after-fee taker-cost edge.
  The release changes EXECUTION only: (1) live taker-cross when the
  after-fee LOWER-BOUND edge at the displayed ask clears the SAME 2% buffer
  the maker path enforces (whole contracts, depth-capped, >= $5 crossing
  notional); (2) live reservation-price resting fallback (rest at the
  highest tick preserving the buffer instead of dropping the candidate);
  (3) target-research crossing at its UNCHANGED zero after-fee point/LCB
  floor, only when displayed depth absorbs the entire intended size, so the
  v3 allocator's policy-sized resting path is preserved. No decision gate,
  sizing cap, account policy, loss pause, or readiness scope changed; the
  frozen `StrategyConfig()` defaults keep every new flag off. Live strategy
  fingerprints moved with the config (limit `b0075c015530e830c11c588b`,
  market `b0fece729659b86d2e1e35f1`); readiness treats any non-legacy
  fingerprint as valid, so the promotion clock is unaffected.
- **Post-deploy state (confirmed with LIVE production data, not just
  backtest):** cutover validation reported exactly two fixed-capital
  ledgers; build_info matched the new revision with a clean tree; 0 failed
  units; 12/12 timers enabled and active; scheduler health succeeded. Within
  hours of the liquid US afternoon window (14:00-17:00 UTC), the live book
  produced real taker-cross fills: order 1711 (KXHIGHTSEA, 8 contracts,
  instant fill at the ask), order 1714 (KXHIGHPHIL, 6 contracts, instant),
  order 1721 (KXHIGHTATL, 14 contracts, instant) -- confirming the natural-
  cross routing fix works against the real Kalshi order book, not only the
  settlement-replay backtest.
- **Production release:** PR #58 is merged. The EC2 runtime, generated
  artifacts, public manifest, and rebuilt React app shell were verified against
  runtime revision `71ac845422fc75cc35e24bb3b3a918dd44f917b3`. The app-shell
  checksum matched locally, on EC2, and on the public site.
- **Fresh account era:** exactly two `$1,000` paper ledgers are active. **Live
  Stability** prioritizes win rate, consistency, and controlled growth and is
  the only readiness profile. **Research ROI** accepts higher bounded paper risk
  against a fixed `$50/day` KPI, equal to 5% of original capital, and is
  excluded from live readiness.
- **Preserved history:** five prior accounts are archived and entry-frozen.
  Sixty-two legacy open paper positions remain settlement-active in the normal
  monitor/settlement lifecycle; no orders, fills, P&L, or resting history were
  deleted or reassigned to either fresh ledger.
- **Accounting safety:** both active ledgers were `$1,000`, `ACTIVE`, and
  reconciled with zero open or pending positions at verification. Invalid
  account identity or reconciliation now fails closed: active profile,
  accounting, and readiness displays disappear instead of inferring a balance.
- **Readiness:** Live Stability is the sole readiness profile, using valid live
  evidence across the legacy and fresh live identities. The deployed status
  was `REPLAY_REQUIRED` with 5 of 12 checks passed; every research account was
  explicitly excluded. This is not real-money ready.
- **Reliability:** Strategy Lab now uses a persistent fixed five-minute
  wall-clock timer. An offset scheduler watchdog verifies the 13 application
  timers, all canonical unit definitions, database/disk health, hashes, source
  provenance, and local/public freshness. It can repair only bounded
  publication staleness and never starts scan, monitor, settlement, or another
  trading action. A separate production canary verifies all 14 timers,
  including the watchdog.
- **Public experience:** the Strategy Lab now exposes both fresh profiles,
  achieved-performance history, daily and cumulative P&L, and true account
  balance. Rapid-hover QA left one tooltip, one active dot, and zero ghost
  cursors; the current-day tooltip showed `$1,000.00` account balance. Desktop
  and 390 px mobile layouts had no page-level horizontal overflow.
- **Execution layout:** Positions & execution log now has balanced gutters,
  more separation from dividers and P&L, and a compact pending-limit empty
  state. The public desktop and mobile layouts were inspected after deployment.
- **Operational health:** zero failed units; 25 canonical systemd units matched
  source; 12 of 12 timers were enabled and active; scheduler health succeeded;
  disk use was 68.4%, below the 85% guard; public and local manifests were fresh,
  source-matched, and snapshot-identical. Natural Strategy cycles generated at
  10:40 and 10:45 UTC after deployment; the latest was present in the public
  manifest published at 10:50 UTC.
- **Safety and access:** real-money execution remains disabled and dry-run
  remains enabled. Keep the narrowly scoped owner SSH rule for the next session;
  revoke it only when the owner says access is no longer needed. Its identifiers
  remain only in ignored operator state.

## What Went Wrong

### Strategy Lab appeared behind

There were two different causes across the recovery:

1. The earlier production Strategy tail query used parameterized SQLite limits.
   Production SQLite selected a full scan over a large decision journal, causing
   a service timeout and stale public Strategy data. PRs #55 and #56 restored a
   bounded indexed plan and separated overlapping maintenance windows.
2. During this restart, the new schema, profiles, and interface existed on the
   implementation branch before production had received both release halves.
   The public site therefore still showed the prior schema/account era until the
   runtime/data sync and separate prebuilt React app-shell sync both completed.
   This was deployment lag, not evidence that the paper engine had stopped.

The release was completed through both audited paths and then verified by exact
source, manifest, app-shell checksum, DOM, and screenshot evidence.

### Completion-relative scheduling could drift

The Strategy timer was completion-relative. A slow cycle moved the next cycle
later, and no independent scheduler knew whether publication was stale, a unit
had drifted, or trading was intentionally paused. The new calendar timer is tied
to wall-clock time. The new watchdog distinguishes safe age-only publication
repair from unsafe timer/unit state and refuses to auto-repair trading services.

### Legacy attribution was easy to mistake for account equity

Early live and research strategies shared economic paper accounts, while later
research policies used isolated accounts. A profile-attribution curve could
therefore be misread as that profile's bankroll, and cross-account totals could
be described as one balance. The new publication and UI separate:

- strategy-attributed P&L;
- true economic account balances;
- two fresh active ledgers; and
- entry-frozen archived histories with settlement state shown explicitly.

Missing historical account balance is now shown as unavailable rather than
synthesized from attributed P&L.

### Network location changed

The owner's public IP changed between houses, so the narrow SSH allowlist no
longer matched. This interrupted operator access but did not prove an
application failure. A narrow owner rule restored access and is intentionally
retained for the next session.

### Maker-only entries starved once the market tightened

After 07-22 the favorite books thinned (displayed ask 21 -> 4-6 contracts,
spreads 3.6c -> 1.5-1.9c) and live volume collapsed (45 placements/day ->
2-9) while win rate stayed ~100%: a fill-capture failure, not an edge
failure. Journal counterfactuals showed capture-eligible expected profit of
$0.8-2.2/day (live, at the unchanged 2% LCB bar with >= $5 depth) and
$8.6-44.5/day (research target, at its unchanged zero floor with full depth
coverage). The 07-26 evening release converts exactly that eligible set to
immediate fills and rests everything else as before. It cannot conjure edge
on days the bars fail; expect live recovery toward $10/day only when
capture-eligible candidates exist, and treat the research $50/day KPI as an
aspiration the market may simply not offer on quiet days.

### Deploy preflight ran out of disk twice, then needed a modern python3

Back-to-back deploys hit the backup preflight space check (snapshot +
restore copy + 1 GiB ~= 19.6 GB): KEEP_DAYS=1 never removes same-day
snapshots, so each earlier same-day deploy's verified 9 GB local rollback
snapshot had to be removed manually after confirming its off-host copy and
checksum existed. Separately, sync_to_box.sh shells `python3` for the
execution/accounting version stamps; the Mac's default python3 is Xcode
3.9 (no `datetime.UTC`) and one run aborted after quiesce+transfer,
leaving the box safely quiesced with the maintenance marker as designed.
The rerun used a PATH with a modern python3 first. Rerun hazard to know:
capture records the CURRENTLY-enabled timer policy, so a rerun from the
quiesced state would capture an empty policy and restore nothing;
neutralized by `systemctl enable` (without `--now`) of the 12-timer policy
before rerunning, so capture saw the true policy while nothing ran
unvalidated.

### Supply decline is a market condition, not a fixable data bug

The LAMP/GFS-MOS HTTP 403s look alarming but do NOT explain the decline: those
feeds supply station-guidance features, not the NWP ensemble that drives EMOS.
`nwp_model_forecasts` is stable at 8 models x 240 rows/day through 07-27
(only `gfs_graphcast025` stopped, on 2026-05-21, two months before the decay).
What actually happened is that the crowd priced closer to the model: mean edge
on APPROVED live rows fell 0.064 -> 0.033-0.056, spreads tightened 3.6c ->
1.5-1.9c, and displayed depth fell 21 -> 4-11 contracts. Distinct approved
opportunities fell from ~20/day to 3-8/day. Nothing in our control caused it
and no safe parameter change reverses it.

### Profit targets were being treated too literally

The July 20 live paper result demonstrated that a strict, high-confidence,
larger-size NO position could produce roughly `$10` in one day. It did not prove
that `$10`, `$16`, or 5% can be repeated daily. Counterfactual review did not
support blindly holding 98-cent exits to settlement merely to collect the last
two cents; Live Stability keeps profit-banking and safety gates. More aggressive
exit and sizing ideas belong in Research ROI, still bounded and paper-only.

## What We Accomplished

### Two-profile strategy restart

- Created one fresh Live Stability paper ledger with `$1,000`.
- Created one fresh Research ROI paper ledger with `$1,000`.
- Fixed the Research ROI daily KPI at `$50`, measured against original capital,
  rather than allowing the denominator or target to drift.
- Kept Live Stability conservative and readiness-bearing.
- Allowed Research ROI higher bounded paper risk while excluding it from
  readiness and live goals.
- Removed the legacy motion book from recurring entry scans. Its retained
  positions still monitor and settle normally.
- Archived every prior or unknown account identity and rejected new-entry
  admission to archived or ambiguous identities.

### Accounting, identity, and replay correctness

- Added canonical account/profile identity across admission, orders, replay,
  reports, and readiness.
- Added exact active-order/ledger lifecycle reconciliation covering fills,
  resting and partial orders, terminal rows, missing rows, and orphans.
- Made deployment cutover require exactly two active fixed-capital reconciled
  ledgers.
- Published Strategy schema v3 with exact active ledgers, archived accounts,
  pending risk/count, and backend-provided `closing_equity`.
- Restricted readiness to valid live evidence across legacy and fresh live
  identities. Research evidence cannot cross into the live cohort.
- Made backend and frontend independently fail closed if active accounting is
  unavailable or malformed.

### Strategy Lab and recruiter-facing design

- Added **Achieved performance & profiles**.
- Separated Strategy attribution from Historical account balances.
- Added true total balance to profile summaries.
- Added account balance as the third tooltip metric when the backend has
  economic balance for that day; older attribution-only days remain honest.
- Disabled tooltip animation and cursor rendering to remove rapid-hover
  remnants and clipped borders.
- Improved profile naming, readiness language, current-book spacing, and the
  pending-limit empty state with the existing HeroUI Pro design system.
- Verified the deployed page at desktop and real 390 px mobile viewports.

### Timers, deployment, and workload reduction

- Replaced Strategy's completion-relative timer with a persistent five-minute
  `OnCalendar` schedule.
- Added a five-minute offset scheduler-health timer.
- Added a root-owned deployment-maintenance marker and recovery trap that
  either restores the captured timer policy or safely re-quiesces.
- Added unit-integrity, database/disk, artifact checksum, provenance, and
  local/public freshness checks.
- Limited automatic repair to Strategy/publication age-only failures.
- Kept the app-shell and runtime publication writers quiesced during the final
  web sync, then restored both timers and reran scheduler health.
- Preserved one short-lived local rollback snapshot plus its independently
  downloaded, integrity-checked, encrypted off-host copy. Normal retention
  removes old local snapshots.

### Security and maintenance

- Restricted NWS-advertised URLs to HTTPS, the exact expected host, no
  credentials, port absent or 443, revalidated redirects, and a 4 MiB cap.
- Fixed the scheduler's root/application lock boundary so validation and lock
  acquisition run as the unprivileged app user; the symlink non-truncation
  regression passes.
- Added a seven-day Dependabot cooldown for routine churn; security updates
  continue to bypass cooldown.
- Cleared stale ignored local runtime databases/data through the canonical
  cleanup script. AWS-generated runtime state remains authoritative.
- Removed redundant recurring motion scans and retained only data/history still
  needed for settlement, research, rollback, or operation.

## Verification Evidence

- PR #58 merged at
  `71ac845422fc75cc35e24bb3b3a918dd44f917b3`.
- GitHub CI: Python 3.12, Python 3.13, and Web (Bun) all passed.
- Full backend/forecaster suite: 2,469 passed, 8 skipped.
- Frontend suite: 153 passed.
- Deployment/watchdog suite: 146 passed.
- Independent focused review: 186 backend/security/deploy checks and 51
  frontend checks passed with no release blocker.
- Production build, lint, icon integrity, Python compile, AWS shell syntax,
  YAML parsing, diff checks, and Bun dependency audit passed.
- The deployment backup was uploaded encrypted, downloaded independently,
  checksum-matched, and passed SQLite integrity and foreign-key checks before
  source transfer.
- Independent post-deploy canary: 0 failures.
- Public app-shell checksum matched local `dist/` and EC2 `webdist`.
- Rapid-hover stress: one visible tooltip, one active dot, zero tooltip cursors.
- Natural five-minute Strategy cycles generated successfully at 10:40 and
  10:45 UTC with schema v3, current accounting, and live-only readiness. The
  latest was promoted in the public manifest at 10:50 UTC.

## Paper Performance Snapshot

These are paper results and research evidence, not promised returns. The table
stops at the last completed published day, 2026-07-25.

| Date | Legacy live strategy attribution | Cross-account Strategy Lab total |
| --- | ---: | ---: |
| 2026-07-20 | +$9.9765 | +$17.4301 |
| 2026-07-21 | +$9.91 | +$18.89 |
| 2026-07-22 | +$7.57 | +$18.22 |
| 2026-07-23 | +$0.83 | +$11.58 |
| 2026-07-24 | +$0.20 | +$7.95 |
| 2026-07-25 | +$0.00 | +$4.38 |

The cross-account column combines strategy-attributed outcomes from
economically separate historical paper accounts and must never be described as
one bankroll's return.

At the 2026-07-26 verification:

- Fresh Live Stability: `$1,000.00` realized equity, `$0.00` realized P&L,
  zero open positions, zero pending limits.
- Fresh Research ROI: `$1,000.00` realized equity, `$0.00` realized P&L, zero
  open positions, zero pending limits.
- Archived accounts: five.
- Archived open positions: 62 total; 10 target-v1 and 52 motion positions were
  still settling.
- Legacy live strategy attribution: `+$45.70` across 80 resolved positions,
  62 wins and 18 losses.
- The legacy shared live account's true all-time realized P&L remained
  `-$41.62`; it is deliberately not presented as the legacy live strategy's
  attributed balance.
- Research ROI's `$50/day` goal was not achieved on activation day and was not
  feasible from the current scan's conservative expected-profit evidence.

## Safety And Interpretation Rules

- Never enable real-money trading as part of an audit, recovery, target chase,
  or UI change.
- Never promise `$10/day`, `$16/day`, 5% per day, or any return. Targets are
  paper research KPIs.
- Never weaken a `NO_TRADE`, after-fee edge, loss-pause, exposure,
  calibration, liquidity, or evidence gate merely to increase activity.
- Report each economic account separately from strategy attribution and
  cross-account research totals.
- Never synthesize account balance from attributed P&L when the backend did not
  publish a true balance.
- Keep AWS access identifiers, credentials, network addresses, and key paths
  out of this file and all tracked project artifacts.

## Known Nonblocking Concerns

- The watchdog deliberately refuses to auto-repair disabled or drifted trading
  timers. That requires operator investigation; only age-only Strategy and
  operational publication staleness is safely repairable.
- LAMP and GFS-MOS NOAA archive paths previously returned HTTP 403 during
  backfill. IEM, Open-Meteo previous runs, NBM, HRRR, truth, and EMOS remained
  available. Replace or remove those fetch paths if the 403 responses persist.
- The runtime revision above is the deployed code revision. A later
  documentation-only commit containing this memory and the reviewer prompt does
  not require another 9.5 GB database-backed runtime deployment because it
  changes no deployed package, unit, SPA asset, or artifact generator.

## Next Session Checklist

1. Print the `Session Brief` above before taking action.
2. Confirm the checkout is clean and compare local `HEAD` with `origin/main`.
3. When production state matters, freshly revalidate runtime source, failed
   units, all 14 timers (13 after the V7 deploy retires the Apple refresh), unit
   integrity, manifest parity/freshness, disk, active
   ledger reconciliation, readiness scope, and real-money safety flags.
4. Keep the narrow owner SSH rule until the owner says access is finished.
5. Continue observing later natural Strategy refreshes and archived-position
   settlements.
6. Treat ignored local runtime files as disposable; use AWS/public artifacts.
7. Update this file after every material incident, deployment, policy change,
   deliberate deferment, or production verification.

## Memory Update Contract

Keep this document compact enough to print its opening brief, but detailed
enough that another engineer can understand the last failure without chat
history. When updating:

1. Timestamp the last production verification.
2. Replace stale status claims rather than stacking contradictions.
3. Record root cause, not only symptoms.
4. Record exact merged/deployed revisions and objective verification.
5. Separate completed work, deliberate retention, and true remaining work.
6. Preserve safety and P&L interpretation rules.
7. Never add secrets, exact access identifiers, key paths, or sensitive
   operator commands.
