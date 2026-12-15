"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "~/lib/utils";
import {
  DashboardHeader,
  DashboardSidebar,
  type NavItem,
} from "~/components/dashboard/chrome";
import {
  ACCENTS,
  DashboardContext,
  type DashboardAccent,
  type DashboardUser,
} from "~/components/dashboard/context";
import type { AtpDashboardData } from "~/components/dashboard/data";
import {
  MarketDetails,
  type Phase,
} from "~/components/dashboard/details";
import {
  HomeIcon,
  KeyIcon,
  LayersIcon,
  SettingsIcon,
  TrophyIcon,
} from "~/components/dashboard/icons";

const OVERLAY_WIDTH = 1180;
const COMPACT_WIDTH = 760;
const EXIT_MS = 150;

function getGridColsClass(navOpen: boolean, isCollapsed: boolean) {
  if (isCollapsed) {
    return navOpen
      ? "grid-cols-[210px_minmax(0,1fr)_0px]"
      : "grid-cols-[58px_minmax(0,1fr)_0px]";
  }
  return navOpen
    ? "grid-cols-[210px_minmax(0,1fr)_328px]"
    : "grid-cols-[58px_minmax(0,1fr)_328px]";
}

const NAV = [
  { page: "overview", href: "/dashboard", label: "Overview", Icon: HomeIcon },
  { page: "markets", href: "/markets", label: "Markets", Icon: LayersIcon },
  {
    page: "leaderboard",
    href: "/leaderboard",
    label: "Leaderboard",
    Icon: TrophyIcon,
  },
  { page: "api-keys", href: "/api-key", label: "API Keys", Icon: KeyIcon },
  { page: "settings", href: "/settings", label: "Settings", Icon: SettingsIcon },
] as const satisfies readonly NavItem[];

export interface DashboardProps {
  data: AtpDashboardData;
  user: DashboardUser;
  children: ReactNode;
}

function useContainerWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

export function Dashboard({ data, user, children }: DashboardProps) {
  const pathname = usePathname();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [rootRef, width] = useContainerWidth();
  const firstMarket = data.markets[0]?.id ?? "";
  const [selectedId, setSelectedId] = useState(firstMarket);
  const [shownId, setShownId] = useState(firstMarket);
  const [phase, setPhase] = useState<Phase>("in");
  const [panelOpen, setPanelOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [accent, setAccent] = useState<DashboardAccent>("amber");
  const [booted, setBooted] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const shownIdRef = useRef(shownId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const reopenRef = useRef<HTMLButtonElement>(null);
  const hideRef = useRef<HTMLButtonElement>(null);

  const overlay = width !== null && width <= OVERLAY_WIDTH;
  const compact = width !== null && width <= COMPACT_WIDTH;
  const layout = useRef({ overlay, compact });
  useEffect(() => {
    layout.current = { overlay, compact };
  }, [overlay, compact]);

  const detailsVisible = overlay ? panelOpen : !collapsed;
  const navFloating = compact && navOpen;

  useEffect(() => {
    const t = window.setTimeout(() => setBooted(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [pathname]);

  useEffect(() => {
    shownIdRef.current = shownId;
  }, [shownId]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const closeMobileNav = useCallback(() => {
    if (layout.current.compact) setNavOpen(false);
  }, []);

  const hideDetails = useCallback(() => {
    const hadFocus =
      panelRef.current?.contains(document.activeElement) ?? false;
    if (layout.current.overlay) setPanelOpen(false);
    else setCollapsed(true);
    if (hadFocus) {
      requestAnimationFrame(() =>
        reopenRef.current?.focus({ preventScroll: true }),
      );
    }
  }, []);

  function showDetails() {
    if (layout.current.overlay) setPanelOpen(true);
    else setCollapsed(false);
    requestAnimationFrame(() =>
      hideRef.current?.focus({ preventScroll: true }),
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (overlay && panelOpen) hideDetails();
    else if (navFloating) setNavOpen(false);
    else return;
    event.preventDefault();
  }

  const ctx = useMemo(() => {
    function openMarket(id: string) {
      setSelectedId(id);
      if (layout.current.overlay) setPanelOpen(true);
      else setCollapsed(false);
      window.clearTimeout(timer.current);
      if (id === shownIdRef.current) {
        setPhase("in");
        return;
      }
      setPhase("out");
      timer.current = window.setTimeout(() => {
        setShownId(id);
        setPhase("pre");
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setPhase("in")),
        );
      }, EXIT_MS);
    }
    return {
      data,
      user,
      uid,
      selectedId,
      openMarket,
      accent,
      setAccent,
    };
  }, [data, user, uid, selectedId, accent]);

  const activeIndex = NAV.findIndex((item) => item.href === pathname);
  const title = NAV[activeIndex]?.label ?? "";
  const isOverview = pathname === "/dashboard";
  const shownMarket =
    data.markets.find((m) => m.id === shownId) ?? data.markets[0];
  const navId = `${uid}-nav`;
  const detailsId = `${uid}-details`;
  const isCollapsed = collapsed || !shownMarket;
  const hasScrim = (overlay && panelOpen) || navFloating;
  const gridColsClass = getGridColsClass(navOpen, isCollapsed);

  return (
    <DashboardContext value={ctx}>
      <div
        ref={rootRef}
        className="relative size-full bg-[var(--ad-bg)] font-sans text-[var(--ad-text)] antialiased"
        style={
          {
            "--accent": ACCENTS[accent].ui,
            "--ad-accent": ACCENTS[accent].ui,
            "--ad-stagger": booted ? "32ms" : "55ms",
            "--radius": "0.625rem",
            "--radius-sm": "6px",
            "--radius-md": "8px",
            "--radius-lg": "10px",
            "--radius-xl": "12px",
          } as CSSProperties
        }
        onKeyDown={onKeyDown}
      >
        <div
          className={cn(
            "relative grid size-full grid-rows-[minmax(0,1fr)] overflow-clip bg-[var(--ad-surface)] transition-[grid-template-columns] duration-300 ease-[var(--ad-ease-spring)]",
            gridColsClass,
            navOpen
              ? "max-[1180px]:grid-cols-[210px_minmax(0,1fr)]"
              : "max-[1180px]:grid-cols-[58px_minmax(0,1fr)]",
            "max-[760px]:grid-cols-[minmax(0,1fr)]",
          )}
        >
          <DashboardSidebar
            navId={navId}
            user={user}
            items={NAV}
            activeIndex={activeIndex}
            navOpen={navOpen}
            compact={compact}
            onNavigate={closeMobileNav}
          />

          <main className="flex h-full min-h-0 min-w-0 flex-col bg-[var(--ad-surface)]">
            <DashboardHeader
              navId={navId}
              detailsId={detailsId}
              title={title}
              navOpen={navOpen}
              hasDetails={Boolean(shownMarket)}
              detailsVisible={detailsVisible}
              reopenRef={reopenRef}
              onToggleNav={() => setNavOpen((o) => !o)}
              onShowDetails={showDetails}
            />
            <div
              className="min-h-0 flex-1 overflow-y-auto px-7 pt-6 pb-10 max-[760px]:px-4 max-[760px]:pt-[18px] max-[760px]:pb-8"
              ref={scrollRef}
            >
              <div
                key={pathname}
                className={isOverview ? "min-[1181px]:h-full" : undefined}
              >
                {children}
              </div>
            </div>
          </main>

          {shownMarket && (
            <MarketDetails
              market={shownMarket}
              phase={phase}
              open={panelOpen}
              visible={detailsVisible}
              panelRef={panelRef}
              hideRef={hideRef}
              onHide={hideDetails}
            />
          )}

          <button
            type="button"
            className={cn(
              "fixed inset-0 z-25 bg-black/35 transition-opacity duration-220",
              hasScrim
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0",
            )}
            aria-label="Close panel"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (panelOpen) hideDetails();
              if (layout.current.compact) setNavOpen(false);
            }}
          />
        </div>
      </div>
    </DashboardContext>
  );
}
