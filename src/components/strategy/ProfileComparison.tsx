import { Card } from "@heroui/react/card";
import { Chip } from "@heroui/react/chip";
import { Icon } from "@iconify/react/offline";
import { pct } from "../../lib/data";
import {
  activeProfiles,
  decisionCountProvenance,
  money,
  profileGate,
  profileGateCounts,
  profileDisplayLabel,
  researchDailyTarget,
  type ProfileEntry,
  type StrategyLab,
} from "../../lib/strategy";
import { ARCHIVED_AT } from "../../lib/archive";
import { usePublication } from "../../lib/publication";

const PROFILE_META: Record<string, { icon: string; blurb: string }> = {
  live: {
    icon: "solar:shield-check-linear",
    blurb: "Live Stability — the paper readiness book, with published edge, drawdown, source, and liquidity gates kept binding.",
  },
  research: {
    icon: "solar:test-tube-linear",
    blurb: "Experimental book — the loosest filters at the smallest stakes, so it records the full range of opportunities quickly.",
  },
  "research-target": {
    icon: "solar:target-linear",
    blurb: "Research ROI — a separate paper account pursuing the fixed objective published for each objective day under a higher bounded-risk policy.",
  },
  "research-motion": {
    icon: "solar:chart-2-linear",
    blurb: "A separate high-activity experimental account built to collect execution evidence. It does not contribute to the daily objective or real-money readiness.",
  },
};

function profileBadge(p: ProfileEntry) {
  if (p.risk_profile === "live") return "Stability · readiness";
  if (p.risk_profile === "research-target") return "ROI research · fixed objective";
  if (p.risk_profile === "research-motion") return "Experimental · high activity";
  return p.profile_type === "primary" ? "Primary" : "Experimental";
}

function accountBoundary(p: ProfileEntry) {
  if (p.risk_profile === "live") return "Separate Live Stability paper account · research and archived results excluded";
  if (p.risk_profile === "research-target") return "Separate Research ROI paper account · excluded from real-money readiness";
  if (p.risk_profile === "research-motion") return "Excluded from the daily objective and real-money readiness";
  return "Legacy research account · used only when canonical sleeves are absent";
}

function feasibilityLabel(value: boolean | null | undefined) {
  if (value === true) return "Feasible from current opportunities";
  if (value === false) return "Not feasible from current opportunities";
  return "Feasibility unknown";
}

function targetProgress(target: NonNullable<ReturnType<typeof researchDailyTarget>>) {
  const maximum =
    target.target_pnl != null && Number.isFinite(target.target_pnl) && target.target_pnl > 0
      ? target.target_pnl
      : null;
  if (maximum == null) return null;
  const value = Math.min(maximum, Math.max(0, target.realized_pnl ?? 0));
  return { maximum, value, pct: (value / maximum) * 100 };
}

interface MetricRow {
  label: string;
  render: (p: ProfileEntry, s: StrategyLab) => { text: string; tone?: "pos" | "neg" };
}

const OPEN_LABEL = ARCHIVED_AT ? "Open at close" : "Open now";
const CANDIDATES_LABEL = ARCHIVED_AT ? "Candidates, final scan" : "Candidates this scan";

const ROWS: MetricRow[] = [
  {
    // The same relabel the ProfileDashboard, LiveHero and EvidenceDossier carry:
    // this field counts terminal positions and profitable EXITS, and most exits
    // are monitor closes, not settlements. One field must not appear under two
    // labels on the same site.
    label: "Closed or settled",
    render: (p) => {
      const sum = p.paper_trading?.summary;
      const wl = sum ? ` · ${sum.win_count}–${sum.loss_count}` : "";
      return { text: `${sum?.closed_positions ?? 0}${wl}` };
    },
  },
  {
    label: "Profitable exits",
    render: (p) => {
      const hr = p.paper_trading?.summary?.hit_rate;
      return { text: hr == null ? "—" : pct(hr, 1) };
    },
  },
  {
    label: "Realized P&L",
    render: (p) => {
      const v = p.paper_trading?.summary?.realized_pnl ?? 0;
      return { text: money(v), tone: v > 0 ? "pos" : v < 0 ? "neg" : undefined };
    },
  },
  {
    label: "ROI · resolved",
    render: (p) => {
      const roi = p.paper_trading?.summary?.roi;
      return { text: roi == null ? "—" : pct(roi, 1), tone: (roi ?? 0) > 0 ? "pos" : (roi ?? 0) < 0 ? "neg" : undefined };
    },
  },
  {
    label: OPEN_LABEL,
    render: (p) => ({ text: `${p.paper_trading?.summary?.open_positions ?? 0}` }),
  },
  {
    label: CANDIDATES_LABEL,
    render: (p) => ({ text: `${p.status?.latest_signal_count ?? 0}` }),
  },
];

const CURRENT_ROWS = new Set([OPEN_LABEL, CANDIDATES_LABEL]);

function BookColumn({ s, p, currentStateAvailable }: { s: StrategyLab; p: ProfileEntry; currentStateAvailable: boolean }) {
  const meta = PROFILE_META[p.risk_profile];
  const target = researchDailyTarget(s, p);
  const targetProgressState = target ? targetProgress(target) : null;
  const primary = p.profile_type === "primary";
  const gate = profileGate(s, p.risk_profile);
  const gateCount = profileGateCounts(gate);
  const counts = decisionCountProvenance(s);
  const approvalRate = gateCount.signals > 0 ? gateCount.approved / gateCount.signals : null;
  const alertOk = currentStateAvailable && (p.status?.alert_level ?? "ok") === "ok";
  const barColor = primary ? "bg-accent" : "bg-[color:var(--series-market)]";
  const displayLabel = profileDisplayLabel(p, researchDailyTarget(s, p)?.policy_version);

  return (
    <Card className="h-full rounded-2xl ring-1 ring-border/70">
      <Card.Header className="flex flex-row items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`grid size-9 place-items-center rounded-lg ring-1 ${
              primary ? "bg-accent-soft text-accent ring-accent/25" : "bg-surface-secondary text-[color:var(--series-market)] ring-border/60"
            }`}
          >
            <Icon icon={meta?.icon ?? "solar:notebook-linear"} className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <Card.Title className="text-base">{displayLabel}</Card.Title>
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <span className={`size-1.5 rounded-full ${alertOk ? "bg-success" : "bg-warning"}`} aria-hidden="true" />
              {currentStateAvailable
                ? p.status?.paper_trading_status ?? (primary ? "primary book" : "experimental book")
                : "Current profile status unavailable"}
            </p>
          </div>
        </div>
        <Chip size="sm" variant="soft" color={primary ? "warning" : "default"}>
          <Chip.Label>{profileBadge(p)}</Chip.Label>
        </Chip>
      </Card.Header>
      <Card.Content className="space-y-4 pt-0">
        {meta && <p className="text-xs leading-relaxed text-muted">{meta.blurb}</p>}

        <p className="rounded-lg bg-surface-secondary px-2.5 py-2 text-[11px] leading-relaxed text-muted ring-1 ring-border/50">
          {accountBoundary(p)}
        </p>

        {p.risk_profile === "research-target" && target && (
          <div className="rounded-xl bg-accent-soft p-3 ring-1 ring-accent/25">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[color:var(--accent-text)]">
                {targetProgressState
                  ? `${money(target.target_pnl, { sign: "negative-only" })} daily target`
                  : "Daily target unavailable"}
              </p>
              <span className="tnum text-xs font-semibold text-foreground">
                {money(target.realized_pnl, { sign: "negative-only" })}
              </span>
            </div>
            {targetProgressState ? (
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"
                role="progressbar"
                aria-label={`${displayLabel} daily target progress`}
                aria-valuemin={0}
                aria-valuemax={targetProgressState.maximum}
                aria-valuenow={targetProgressState.value}
              >
                <div
                  className="bar-grow h-full rounded-full bg-accent"
                  style={{ width: `${targetProgressState.pct}%` }}
                />
              </div>
            ) : (
              <p role="status" className="mt-2 text-[11px] text-muted">
                Objective amount unavailable in this publication.
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
              <span>Remaining {money(target.remaining_pnl, { sign: "negative-only" })}</span>
              <span>{feasibilityLabel(target.target_feasible)}</span>
            </div>
          </div>
        )}

        <dl className="divide-y divide-border/50">
          {ROWS.map((row) => {
            const { text, tone } =
              !currentStateAvailable && CURRENT_ROWS.has(row.label)
                ? { text: "Unavailable" }
                : row.render(p, s);
            const toneClass = tone === "pos" ? "text-success" : tone === "neg" ? "text-danger" : "text-foreground";
            return (
              <div key={row.label} className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-xs text-muted">{row.label}</dt>
                <dd className={`tnum font-display text-sm font-semibold ${toneClass}`}>{text}</dd>
              </div>
            );
          })}
        </dl>

        {/* Same caveat the ProfileDashboard prints, because it is the same
            field: the label describes exits, not settlements. */}
        <p className="text-[11px] leading-relaxed text-muted">
          A profitable exit is any closed-or-settled position that realized a gain; most exits are monitor
          take-profit or stop closes rather than market settlements.
        </p>

        {gate && gateCount.signals > 0 && (
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wide text-muted">
                {counts.cached ? `Gate approvals · as of ${counts.asOf}` : "Gate approvals · window"}
              </span>
              <span className="tnum text-xs font-medium text-foreground">
                {gateCount.approved.toLocaleString()}
                <span className="font-normal text-muted"> / {gateCount.signals.toLocaleString()}</span>
              </span>
            </div>
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/10"
              role="img"
              aria-label={`${displayLabel} approved ${gateCount.approved} of ${gateCount.signals} gate evaluations (${pct(approvalRate, 2)}).`}
            >
              <div className={`bar-grow h-full rounded-full ${barColor}`} style={{ width: `${Math.max((approvalRate ?? 0) * 100, 0.6)}%` }} />
            </div>
            <p className="mt-1 text-[11px] text-muted">
              {pct(approvalRate, 2)} published approval rate
              {counts.cached
                ? ` for the cached window ending ${counts.asOf}; these are not current-runtime totals.`
                : " for this window."}
            </p>
          </div>
        )}
      </Card.Content>
    </Card>
  );
}

/** The isolated books shown together — same metric rows in
    the same order so size, activity, profitable exits and P&L compare at a glance. No
    toggle: both books are always visible. */
export function ProfileComparison({ s }: { s: StrategyLab }) {
  const { strategy } = usePublication();
  const currentStateAvailable = strategy.state === "fresh";
  const profiles = activeProfiles(s);
  if (profiles.length < 2) return null;
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {profiles.map((p) => (
        <BookColumn key={p.risk_profile} s={s} p={p} currentStateAvailable={currentStateAvailable} />
      ))}
    </div>
  );
}
