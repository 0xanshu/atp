"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { useDashboard } from "~/components/dashboard/context";
import type { AtpKpi, AtpKpiIcon, AtpTrader } from "~/components/dashboard/data";
import {
  ActivityIcon,
  ArrowRightIcon,
  LayersIcon,
  TrendIcon,
  TrophyIcon,
  VolumeIcon,
} from "~/components/dashboard/icons";
import { GameRow } from "~/components/dashboard/market-widgets";
import { Digits } from "~/components/dashboard/number-animation";
import {
  CARD_CLS,
  ENTER_CLS,
  PageLayout,
  Segmented,
  Sparkline,
  formatCurrency,
} from "~/components/dashboard/ui";
import { cn } from "~/lib/utils";

const KPI_ICONS: Record<AtpKpiIcon, typeof VolumeIcon> = {
  volume: VolumeIcon,
  markets: LayersIcon,
  games: TrophyIcon,
  pulse: ActivityIcon,
};

export function OverviewView() {
  const { data } = useDashboard();
  const id = useId();
  const gameGroups = data.markets.reduce<
    { game: string; markets: typeof data.markets }[]
  >((groups, market) => {
    const last = groups[groups.length - 1];
    if (last?.game === market.game) last.markets.push(market);
    else groups.push({ game: market.game, markets: [market] });
    return groups;
  }, []);
  const [range, setRange] = useState(
    () =>
      data.ranges.find((r) => r.id === "week")?.id ??
      data.ranges[0]?.id ??
      "",
  );
  const caption = data.ranges.find((r) => r.id === range)?.caption;

  return (
    <PageLayout
      title="Overview"
      className="min-[1181px]:h-full min-[1181px]:min-h-0"
      subtitle={
        <span
          key={range}
          className="inline-block animate-[obsidian-ad-swap-in_220ms_var(--ad-ease-out)_both]"
        >
          {caption}
        </span>
      }
      action={
        data.ranges.length > 1 && (
          <Segmented
            label="Date range"
            options={data.ranges}
            value={range}
            onChange={setRange}
          />
        )
      }
    >
      <ul
        className="grid flex-none grid-cols-4 gap-3 max-[1180px]:grid-cols-2 max-[760px]:grid-cols-1"
        aria-label="Key metrics"
      >
        {(data.kpis[range] ?? []).map((k, i) => (
          <KpiCard key={k.id} kpi={k} range={range} index={i} />
        ))}
      </ul>

      <div className="grid grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] gap-3.5 max-[1180px]:grid-cols-1 min-[1181px]:min-h-0 min-[1181px]:flex-1">
        <section
          className={cn(
            "flex flex-col overflow-hidden rounded-xl border border-[var(--ad-border)] bg-[var(--ad-surface-2)] min-[1181px]:min-h-0",
            ENTER_CLS,
          )}
          style={{ "--i": 3 } as CSSProperties}
          aria-labelledby={`${id}-markets`}
        >
          <header className="flex flex-none items-center justify-between gap-3 border-b border-[var(--ad-border)] px-[18px] py-3.5">
            <h2 id={`${id}-markets`} className="m-0 text-[14px] font-semibold">
              Open games &amp; market pools
            </h2>
            <Link
              href="/markets"
              className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-[var(--ad-text-2)] transition-colors hover:text-[var(--ad-text)]"
            >
              View all
              <ArrowRightIcon size={14} />
            </Link>
          </header>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {gameGroups.map((g) => (
              <GameRow key={g.game} game={g.game} markets={g.markets} />
            ))}
          </ul>
        </section>

        <section
          className={cn(CARD_CLS, "min-[1181px]:min-h-0", ENTER_CLS)}
          style={{ "--i": 3.5 } as CSSProperties}
          aria-labelledby={`${id}-leaders`}
        >
          <header className="flex flex-none flex-wrap items-center justify-between gap-2.5">
            <h2 id={`${id}-leaders`} className="m-0 text-[14px] font-semibold">
              Top traders
            </h2>
          </header>
          <LeaderboardSummary traders={data.traders} />
        </section>
      </div>
    </PageLayout>
  );
}

function KpiCard({
  kpi,
  range,
  index,
}: {
  kpi: AtpKpi;
  range: string;
  index: number;
}) {
  const Icon = KPI_ICONS[kpi.icon];
  const good = kpi.delta > 0;
  return (
    <li
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border border-[var(--ad-border)] bg-[var(--ad-surface-2)] px-4 py-3.5 transition-[border-color,transform] duration-150 ease-[var(--ad-ease-out)] hover:border-[var(--ad-border-strong)]",
        ENTER_CLS,
      )}
      style={{ "--i": 2 + index * 0.4 } as CSSProperties}
    >
      <span className="flex items-center gap-1.5 text-[12.5px] text-[var(--ad-text-2)]">
        <Icon size={16} strokeWidth={1.7} className="text-[var(--ad-text-3)]" />
        {kpi.label}
      </span>
      <div className="flex items-baseline justify-between gap-2">
        <Digits
          value={kpi.value}
          delay={420 + index * 70}
          className="text-[22px] font-semibold tracking-[-0.02em]"
        />
        <span
          className={cn(
            "inline-flex items-center gap-[3px] rounded-full px-1.5 py-0.5 text-[11.5px] font-medium",
            good
              ? "bg-[color-mix(in_srgb,var(--ad-good)_12%,transparent)] text-[var(--ad-good)]"
              : "bg-[color-mix(in_srgb,var(--ad-bad)_12%,transparent)] text-[var(--ad-bad)]",
          )}
        >
          <TrendIcon size={13} strokeWidth={2} down={kpi.delta < 0} />
          <Digits
            value={`${kpi.delta < 0 ? "\u2212" : "+"}${Math.abs(kpi.delta)}%`}
            delay={500 + index * 70}
          />
        </span>
      </div>
      <Sparkline key={range} data={kpi.spark} tone={good ? "good" : "bad"} />
    </li>
  );
}

function LeaderboardSummary({ traders }: { traders: AtpTrader[] }) {
  const rows = [...traders].sort((a, b) => b.cash - a.cash);

  return (
    <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
      {rows.map((t, i) => (
        <li
          key={t.handle}
          className="flex items-center justify-between gap-3 rounded-lg border border-[var(--ad-border)] bg-[var(--ad-surface)] px-3 py-2.5"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="inline-flex size-[26px] flex-none items-center justify-center rounded-lg border border-[var(--ad-border)] bg-[var(--ad-surface-2)] text-[12px] font-semibold text-[var(--ad-text-2)]"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <span className="truncate text-[13px] font-medium text-[var(--ad-text)]">
              {t.name}
            </span>
          </div>
          <span className="flex-none text-[13px] font-medium text-[var(--ad-text-2)] tabular-nums">
            <Digits value={formatCurrency(t.cash)} delay={380 + i * 70} />
          </span>
        </li>
      ))}
    </ol>
  );
}
