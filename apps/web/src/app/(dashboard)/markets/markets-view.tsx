"use client";

import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
} from "react";
import { SearchIcon } from "~/components/dashboard/icons";
import {
  MarketTimer,
  OutcomeBar,
  StatusPill,
} from "~/components/dashboard/market-widgets";
import type { AtpMarketStatus } from "~/components/dashboard/data";
import {
  CARD_CLS,
  ENTER_CLS,
  PageLayout,
  Segmented,
  formatCurrency,
} from "~/components/dashboard/ui";
import { apiUrl } from "~/lib/api";
import { cn } from "~/lib/utils";

type Teams = {
  team_a: string;
  team_b: string;
};

type ApiMarket = {
  id: string;
  market: number;
  percent_a: number;
  percent_b: number;
  total_pool: number;
  closes_at: string;
};

type ApiGame = {
  id: string;
  teams: Teams;
  sport: "Football" | "Basketball" | "Baseball";
  markets: ApiMarket[];
};

type GamesResponse = {
  games: ApiGame[];
};

function isMarketOpen(market: ApiMarket, now: number): boolean {
  return Date.parse(market.closes_at) > now;
}

function marketStatus(market: ApiMarket): AtpMarketStatus {
  return { kind: market.total_pool >= 3000 ? "hot" : "live" };
}

function minutesUntil(closesAt: string, now: number): number {
  const ms = Date.parse(closesAt) - now;
  return Math.max(0, Math.round(ms / 60_000));
}

export function MarketsView() {
  const [query, setQuery] = useState("");
  const [sport, setSport] = useState<
    "all" | "Football" | "Basketball" | "Baseball"
  >("all");
  const [games, setGames] = useState<ApiGame[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getGames = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(apiUrl("/v1/games"), {
        method: "GET",
        credentials: "include",
        signal,
      });
      if (!response.ok) {
        throw new Error(`Failed to load games (${response.status})`);
      }
      const payload = (await response.json()) as GamesResponse;
      setNow(Date.now());
      setGames(payload.games ?? []);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Failed to load games");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void getGames(controller.signal);
    return () => controller.abort();
  }, [getGames]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1_000);
    return () => window.clearInterval(id);
  }, []);

  const q = query.trim().toLowerCase();
  const openGames = games
    .map((g) => ({
      ...g,
      markets: g.markets.filter((m) => isMarketOpen(m, now)),
    }))
    .filter((g) => g.markets.length > 0);
  const visibleGames = openGames
    .filter((g) => sport === "all" || g.sport === sport)
    .map((g) => ({
      ...g,
      markets: g.markets.filter(
        (m) =>
          !q ||
          `${g.teams.team_a} vs ${g.teams.team_b}`.toLowerCase().includes(q) ||
          `market ${m.market}`.includes(q) ||
          g.teams.team_a.toLowerCase().includes(q) ||
          g.teams.team_b.toLowerCase().includes(q),
      ),
    }))
    .filter((g) => g.markets.length > 0);

  return (
    <PageLayout
      title="Markets"
      subtitle="All open games and market pools on ATP."
      action={
        <Segmented
          label="Filter by sport"
          options={[
            { id: "all", label: "All" },
            { id: "Football", label: "Football" },
            { id: "Basketball", label: "Basketball" },
            { id: "Baseball", label: "Baseball" },
          ]}
          value={sport}
          onChange={setSport}
        />
      }
    >
      <div
        className={cn("relative flex items-center", ENTER_CLS)}
        style={{ "--i": 1.5 } as CSSProperties}
      >
        <SearchIcon
          size={15}
          className="pointer-events-none absolute left-3 text-[var(--ad-text-3)]"
        />
        <input
          type="search"
          aria-label="Filter games, outcomes, or markets"
          className="h-[38px] w-full rounded-[10px] border border-[var(--ad-border)] bg-[var(--ad-surface-2)] pr-3 pl-9 text-[13px] text-[var(--ad-text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ad-accent)]"
          placeholder="Filter games, outcomes, or markets…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-3 py-20 text-[13px] text-[var(--ad-text-2)]"
        >
          <span
            className="size-6 animate-spin rounded-full border-2 border-[var(--ad-border)] border-t-[var(--ad-accent)]"
            aria-hidden="true"
          />
          Loading markets…
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--ad-border-strong)] p-7 text-center text-[13px] text-[var(--ad-text-2)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void getGames()}
            className="cursor-pointer rounded-lg bg-[var(--ad-accent)] px-3.5 py-2 text-[12.5px] font-medium text-white transition-transform duration-150 ease-[var(--ad-ease-out)] hover:opacity-90 active:scale-[0.96]"
          >
            Retry
          </button>
        </div>
      ) : visibleGames.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--ad-border-strong)] p-7 text-center text-[13px] text-[var(--ad-text-3)]">
          {openGames.length === 0
            ? "No open markets right now."
            : "No markets match your filters."}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {visibleGames.map((game, gi) => (
            <section
              key={game.id}
              className={cn("flex flex-col gap-3", ENTER_CLS)}
              style={{ "--i": 2 + gi * 0.5 } as CSSProperties}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="m-0 text-[15px] font-semibold">
                  {game.teams.team_a} vs {game.teams.team_b}
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 max-[760px]:grid-cols-1">
                {game.markets.map((m) => (
                  <article
                    key={m.id}
                    className={cn(
                      CARD_CLS,
                      "gap-4 transition-colors duration-150 hover:border-[var(--ad-border-strong)]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] font-semibold">
                        Market {m.market}
                      </span>
                      <StatusPill status={marketStatus(m)} />
                    </div>

                    <div className="flex items-end justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10.5px] font-medium tracking-[0.08em] text-[var(--ad-text-3)] uppercase">
                          Total pool
                        </span>
                        <span className="text-[24px] leading-none font-semibold tracking-[-0.02em] text-[var(--ad-text)] tabular-nums">
                          {formatCurrency(m.total_pool)}
                        </span>
                      </div>
                      <MarketTimer minutes={minutesUntil(m.closes_at, now)} />
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2.5 text-[12.5px] font-medium text-[var(--ad-text)]">
                        <span className="truncate">{game.teams.team_a}</span>
                        <span className="truncate text-right">
                          {game.teams.team_b}
                        </span>
                      </div>
                      <OutcomeBar
                        outcomeA={{ label: game.teams.team_a, percent: m.percent_a }}
                        outcomeB={{ label: game.teams.team_b, percent: m.percent_b }}
                        showLabels
                        className="h-8 rounded-lg text-[12px] font-semibold text-black tabular-nums"
                      />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageLayout>
  );
}
