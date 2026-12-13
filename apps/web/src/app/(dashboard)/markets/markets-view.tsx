"use client";

import { useState, type CSSProperties } from "react";
import { useDashboard } from "~/components/dashboard/context";
import { SearchIcon } from "~/components/dashboard/icons";
import {
  OutcomeBar,
  StatusPill,
} from "~/components/dashboard/market-widgets";
import {
  CARD_CLS,
  ENTER_CLS,
  OUTLINE_BUTTON_CLS,
  PageLayout,
  Segmented,
  formatCurrency,
} from "~/components/dashboard/ui";
import { cn } from "~/lib/utils";

export function MarketsView() {
  const { data, selectedId, openMarket } = useDashboard();
  const [query, setQuery] = useState("");
  const [sport, setSport] = useState<
    "all" | "Football" | "Basketball" | "Baseball"
  >("all");

  const filtered = data.markets.filter((m) => {
    const matchesSport = sport === "all" || m.sport === sport;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.game.toLowerCase().includes(q) ||
      m.name.toLowerCase().includes(q) ||
      m.outcomeA.label.toLowerCase().includes(q) ||
      m.outcomeB.label.toLowerCase().includes(q);
    return matchesSport && matchesQuery;
  });

  const grouped = data.games
    .map((g) => ({
      game: g.game,
      markets: filtered.filter((m) => m.game === g.game),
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

      <div className="flex flex-col gap-6">
        {grouped.map((group, gi) => (
          <section
            key={group.game}
            className={cn("flex flex-col gap-3", ENTER_CLS)}
            style={{ "--i": 2 + gi * 0.5 } as CSSProperties}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="m-0 text-[15px] font-semibold">{group.game}</h2>
              <span className="text-[12px] text-[var(--ad-text-3)]">
                {group.markets.length}{" "}
                {group.markets.length === 1 ? "market" : "markets"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 max-[760px]:grid-cols-1">
              {group.markets.map((m) => (
                <article
                  key={m.id}
                  className={cn(
                    CARD_CLS,
                    selectedId === m.id && "border-[var(--ad-accent)]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <span className="text-[13px] font-semibold">{m.name}</span>
                    <StatusPill status={m.status} />
                  </div>
                  <div className="flex items-center justify-between gap-2.5 text-[12px] text-[var(--ad-text-2)]">
                    <span>{m.outcomeA.label}</span>
                    <span className="text-right">{m.outcomeB.label}</span>
                  </div>
                  <OutcomeBar
                    outcomeA={m.outcomeA}
                    outcomeB={m.outcomeB}
                    showLabels
                    className="h-[26px] rounded-lg text-[12px] font-semibold text-white tabular-nums"
                  />
                  <div className="flex items-center justify-between gap-2.5">
                    <span className="text-[12.5px] text-[var(--ad-text-2)]">
                      Total pool:{" "}
                      <strong className="text-[var(--ad-text)] tabular-nums">
                        {formatCurrency(m.totalPool)}
                      </strong>
                    </span>
                    <button
                      type="button"
                      className={OUTLINE_BUTTON_CLS}
                      aria-pressed={selectedId === m.id}
                      onClick={() => openMarket(m.id)}
                    >
                      Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        <div
          className={cn(
            "rounded-xl border border-dashed border-[var(--ad-border-strong)] p-7 text-center text-[13px] text-[var(--ad-text-3)]",
            ENTER_CLS,
          )}
          style={{ "--i": 4 } as CSSProperties}
        >
          Coming soon.
        </div>
      </div>
    </PageLayout>
  );
}
