"use client";

import type { CSSProperties } from "react";
import { useDashboard } from "~/components/dashboard/context";
import { RankedRow } from "~/components/dashboard/market-widgets";
import { Digits } from "~/components/dashboard/number-animation";
import {
  CARD_CLS,
  ENTER_CLS,
  PageLayout,
  formatCurrency,
} from "~/components/dashboard/ui";
import { cn } from "~/lib/utils";

export function LeaderboardView() {
  const { data } = useDashboard();
  const topVol = Math.max(...data.traders.map((t) => t.volume), 1);

  return (
    <PageLayout
      title="Leaderboard"
      subtitle="Top desks and traders ranked by settled pool volume and win rate."
    >
      <section className={cn(CARD_CLS, ENTER_CLS)} style={{ "--i": 2 } as CSSProperties}>
        <ol className="flex flex-col gap-3.5">
          {data.traders.map((t, i) => (
            <RankedRow
              key={t.handle}
              rank={i + 1}
              color={t.color}
              share={t.volume / topVol}
              title={
                <>
                  {t.name}{" "}
                  <span className="font-normal text-[var(--ad-text-3)]">
                    · {t.role}
                  </span>
                </>
              }
              value={
                <Digits
                  value={formatCurrency(t.volume)}
                  delay={240 + i * 70}
                />
              }
              badge={`+${formatCurrency(t.profit)} PnL`}
              meta={`${t.winRate}% win · ${t.trades} trades`}
            />
          ))}
        </ol>
      </section>
    </PageLayout>
  );
}
