import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Skeleton } from "@heroui/react/skeleton";
import { useDashboardData } from "./lib/data";
import { useTheme } from "./lib/theme";
import { ROUTES, useHashRoute } from "./lib/useHashRoute";
import { TopBar } from "./components/layout/TopBar";
import { PublicationStatusBanner } from "./components/layout/PublicationStatusBanner";
import { Footer } from "./components/Footer";
import { LoadingState, ErrorState } from "./components/States";
import { ErrorBoundary } from "./components/ErrorBoundary";

const OverviewView = lazy(() =>
  import("./components/views/OverviewView").then((module) => ({ default: module.OverviewView })),
);
const StoryView = lazy(() =>
  import("./components/views/StoryView").then((module) => ({ default: module.StoryView })),
);
const MethodologyView = lazy(() => import("./components/views/MethodologyView"));
const StrategyLabView = lazy(() => import("./components/views/StrategyLabView"));
const CommandPalette = lazy(() =>
  import("./components/layout/CommandPalette").then((module) => ({ default: module.CommandPalette })),
);

const REPO = "https://github.com/Jaxsonb04/weather_edge";
const LIVE = "https://jaxsonb04.github.io/weather_edge/";
const DISCLAIMER = "Paper-trading research only. Live orders are disabled.";

function ViewLoader() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      <p role="status" aria-live="polite" className="sr-only">Loading…</p>
      <div className="skeleton--shimmer relative flex flex-col gap-4 overflow-hidden" aria-hidden="true">
        <Skeleton animationType="none" className="h-6 w-40 rounded-full" />
        <Skeleton animationType="none" className="h-10 w-2/3 rounded-2xl" />
        <Skeleton animationType="none" className="mt-6 h-72 w-full rounded-3xl" />
      </div>
    </div>
  );
}

export default function App() {
  const { data, error } = useDashboardData();
  const { mode, toggle } = useTheme();
  const { route, navigate } = useHashRoute();
  // Menu and search share one overlay state, including the keyboard shortcut.
  const [activeOverlay, setActiveOverlay] = useState<"menu" | "command" | null>(null);
  const cmdOpen = activeOverlay === "command";
  // Once opened the palette stays mounted. Unmounting the overlay subtree in the
  // same commit that closes it tears down React Aria's focus scope before it can
  // restore focus, dropping focus to <body>. Command.Backdrop's isOpen is what
  // drives visibility, so a mounted-but-closed palette renders nothing.
  const [cmdMounted, setCmdMounted] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const hasValidSignal = data != null && typeof data.signal === "object" && data.signal !== null;

  // SPA focus management: move focus to the route heading after navigation,
  // including after a lazy route chunk finishes rendering.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    // A route can load while its navigation overlay is still exiting. Wait
    // until main is accessible before moving focus out of the modal's scope.
    // Any subsequent user interaction cancels this pending focus handoff.
    const origin = document.activeElement;
    const fromOverlay = Boolean(origin?.closest('[role="dialog"]'));
    let interrupted = false;
    const cancelFocus = () => { interrupted = true; };
    document.addEventListener("pointerdown", cancelFocus, true);
    document.addEventListener("keydown", cancelFocus, true);
    let attempts = 0;
    let timer = 0;
    const focusHeading = () => {
      if (interrupted) return;
      if (mainRef.current?.closest('[aria-hidden="true"], [inert]')) {
        if (attempts++ < 100) timer = window.setTimeout(focusHeading, 20);
        return;
      }
      if (!fromOverlay && document.activeElement !== origin) return;
      const heading = document.getElementById(`${route}-page-title`);
      if (heading) heading.focus({ preventScroll: true });
      else if (attempts++ < 100) timer = window.setTimeout(focusHeading, 20);
    };
    timer = window.setTimeout(focusHeading, 0);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", cancelFocus, true);
      document.removeEventListener("keydown", cancelFocus, true);
    };
  }, [route]);

  useEffect(() => {
    if (cmdOpen) setCmdMounted(true);
  }, [cmdOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setActiveOverlay((open) => open === "command" ? null : "command");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus({ preventScroll: true });
          mainRef.current?.scrollIntoView?.();
        }}
        className="fixed left-4 top-3 z-50 inline-flex min-h-11 -translate-y-20 items-center rounded-full bg-foreground px-4 text-sm font-semibold text-background no-underline transition-transform duration-150 focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus)] motion-reduce:transition-none"
      >
        Skip to main content
      </a>
      <TopBar
        mode={mode}
        onToggleTheme={toggle}
        onOpenCommand={() => setActiveOverlay("command")}
        menuOpen={activeOverlay === "menu"}
        onMenuOpenChange={(open) => setActiveOverlay((current) => open ? "menu" : current === "menu" ? null : current)}
        route={route}
        repoUrl={REPO}
        liveUrl={LIVE}
      />
      {route !== "story" && <PublicationStatusBanner />}
      {cmdMounted && (
        <Suspense fallback={null}>
          <CommandPalette
            open={cmdOpen}
            onOpenChange={(open) => setActiveOverlay((current) => open ? "command" : current === "command" ? null : current)}
            onToggleTheme={toggle}
            onNavigate={navigate}
            repoUrl={REPO}
            liveUrl={LIVE}
          />
        </Suspense>
      )}

      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        aria-label={`${ROUTES.find((item) => item.id === route)?.label ?? "WeatherEdge"} content`}
        aria-labelledby={`${route}-page-title`}
        className="min-h-screen flex-1 focus:outline-none"
      >
        {/* Keyed by route so each view replays one short CSS entrance, and by
            data arrival so content rises over its skeleton instead of snapping.
            The Story and the Lab load their own data and must not remount. CSS, not a frame
            callback, so a backgrounded tab still settles visible. */}
        <div key={route === "lab" || route === "story" ? route : `${route}-${data ? "ready" : "loading"}`} className="route-enter">
        {route === "story" ? (
          <ErrorBoundary key={route}>
            <Suspense fallback={<ViewLoader />}>
              <StoryView />
            </Suspense>
          </ErrorBoundary>
        ) : route === "lab" ? (
          <ErrorBoundary key={route} title="Couldn't load Strategy Lab">
            <Suspense fallback={<ViewLoader />}>
              <StrategyLabView />
            </Suspense>
          </ErrorBoundary>
        ) : error && !data ? (
          <ErrorState message={error} />
        ) : !data ? (
          <LoadingState />
        ) : !hasValidSignal ? (
          <ErrorState message="Published trading signal is missing or invalid." />
        ) : route === "methodology" ? (
          <ErrorBoundary key={route}>
            <Suspense fallback={<ViewLoader />}>
              <MethodologyView data={data} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <ErrorBoundary key={route}>
            <Suspense fallback={<ViewLoader />}>
              <OverviewView data={data} />
            </Suspense>
          </ErrorBoundary>
        )}
        </div>
      </main>

      <Footer disclaimer={data?.signal?.disclaimer ?? DISCLAIMER} repoUrl={REPO} liveUrl={LIVE} />
    </div>
  );
}
