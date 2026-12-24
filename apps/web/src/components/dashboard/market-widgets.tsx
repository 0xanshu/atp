"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "~/lib/utils";
import type { AtpMarketItem, AtpMarketStatus } from "./data";
import { ActivityIcon, CheckIcon, ClockIcon, VolumeIcon } from "./icons";
import { formatCurrency } from "./ui";

const STATUS_TEXT: Record<AtpMarketStatus["kind"], string> = {
  live: "Live",
  hot: "High volume",
  settled: "Settled",
};

const STATUS_ICON = {
  live: ActivityIcon,
  hot: VolumeIcon,
  settled: CheckIcon,
} as const;

export function StatusPill({ status }: { status: AtpMarketStatus }) {
  const Icon = STATUS_ICON[status.kind];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11.5px] font-medium whitespace-nowrap",
        status.kind === "live" &&
          "bg-[color-mix(in_srgb,var(--ad-good)_12%,transparent)] text-[var(--ad-good)]",
        status.kind === "hot" &&
          "bg-[color-mix(in_srgb,var(--ad-warn)_14%,transparent)] text-[var(--ad-warn)]",
        status.kind === "settled" &&
          "bg-[var(--ad-hover)] text-[var(--ad-text-2)]",
      )}
    >
      <Icon size={13} strokeWidth={2} />
      {STATUS_TEXT[status.kind]}
    </span>
  );
}

export function MarketTimer({ minutes }: { minutes: number }) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.round(minutes * 60)),
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const h = Math.floor(secondsLeft / 3600);
  const m = Math.floor((secondsLeft % 3600) / 60);
  const s = secondsLeft % 60;
  const closed = secondsLeft === 0;
  const time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

  return (
    <span
      role="timer"
      aria-label={closed ? "Market closed" : `Closes in ${h} hours ${m} minutes`}
      className={cn(
        "inline-flex flex-none items-center gap-1.5 rounded-full border border-[var(--ad-border)] bg-[var(--ad-surface)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ad-text-2)] tabular-nums",
        closed && "text-[var(--ad-text-3)]",
      )}
    >
      <ClockIcon size={13} className="text-[var(--ad-text-3)]" />
      {closed ? "Closed" : time}
    </span>
  );
}

export function OutcomeBar({
  outcomeA,
  outcomeB,
  showLabels = false,
  className,
}: {
  outcomeA: AtpMarketItem["outcomeA"];
  outcomeB: AtpMarketItem["outcomeB"];
  showLabels?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex overflow-hidden bg-[var(--ad-border)]",
        className,
      )}
      role="img"
      aria-label={`${outcomeA.label} ${outcomeA.percent}%, ${outcomeB.label} ${outcomeB.percent}%`}
    >
      <span
        className={cn(
          "bg-[#ffb26b] transition-[width] duration-420 ease-[var(--ad-ease-out)]",
          showLabels && "flex items-center pl-2",
        )}
        style={{ width: `${outcomeA.percent}%` }}
      >
        {showLabels ? `${outcomeA.percent}%` : null}
      </span>
      <span
        className={cn(
          "border-l border-white/35 bg-[#ffd6a5] transition-[width] duration-420 ease-[var(--ad-ease-out)]",
          showLabels && "flex items-center justify-end pr-2",
        )}
        style={{ width: `${outcomeB.percent}%` }}
      >
        {showLabels ? `${outcomeB.percent}%` : null}
      </span>
    </div>
  );
}

export function RankedRow({
  rank,
  color,
  share,
  title,
  value,
  badge,
  meta,
}: {
  rank: number;
  color: string;
  share: number;
  title: ReactNode;
  value: ReactNode;
  badge: ReactNode;
  meta: ReactNode;
}) {
  return (
    <li
      className="flex items-start gap-2.5"
      style={{ "--row": rank - 1, "--c": color } as CSSProperties}
    >
      <span
        className="inline-flex size-[26px] flex-none items-center justify-center rounded-lg border border-[var(--ad-border)] bg-[var(--ad-surface)] text-[12px] font-semibold text-[var(--ad-text-2)]"
        aria-hidden="true"
      >
        {rank}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
        <div className="flex justify-between gap-2 text-[13px]">
          <span className="font-medium">{title}</span>
          <span className="text-[var(--ad-text-2)] tabular-nums">{value}</span>
        </div>
        <div
          className="h-[5px] overflow-hidden rounded-full bg-[var(--ad-border)]"
          aria-hidden="true"
        >
          <span
            className="block h-full w-[calc(var(--share,0)*100%)] origin-left rounded-full bg-[var(--c,var(--ad-accent))] animate-[obsidian-ad-share_600ms_var(--ad-ease-out)_both] [animation-delay:calc(var(--row,0)*60ms+220ms)]"
            style={{ "--share": share } as CSSProperties}
          />
        </div>
        <div className="flex items-center gap-2 text-[11.5px] text-[var(--ad-text-3)]">
          <span className="rounded-[5px] bg-[color-mix(in_srgb,var(--ad-good)_12%,transparent)] px-1.5 py-[1px] text-[11px] font-medium text-[var(--ad-good)]">
            {badge}
          </span>
          <span>{meta}</span>
        </div>
      </div>
    </li>
  );
}

export function GameRow({
  game,
  markets,
}: {
  game: string;
  markets: AtpMarketItem[];
}) {
  const status: AtpMarketStatus = markets.some((m) => m.status.kind === "live")
    ? { kind: "live" }
    : (markets[0]?.status ?? { kind: "live" });

  return (
    <li className="flex flex-col gap-2.5 border-b border-[var(--ad-border)] px-4 py-3 transition-colors duration-150 last:border-b-0 hover:bg-[var(--ad-hover)]">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-[13.5px] font-medium">{game}</p>
        <StatusPill status={status} />
      </div>
      <div className="grid grid-cols-2 gap-8 max-[520px]:grid-cols-1">
        {markets.map((market) => (
          <div key={market.id} className="flex min-w-0 flex-col gap-2">
            <p className="m-0 text-[12px] text-[var(--ad-text-2)]">
              {market.name} ·{" "}
              <span className="tabular-nums">
                {formatCurrency(market.totalPool)} pool
              </span>
            </p>
            <div className="flex items-center gap-1 px-1">
              <span className="w-8 flex-none text-[11px] text-[var(--ad-text-2)] tabular-nums">
                {market.outcomeA.percent}%
              </span>
              <OutcomeBar
                outcomeA={market.outcomeA}
                outcomeB={market.outcomeB}
                className="h-1.5 min-w-0 flex-1 rounded-full"
              />
              <span className="w-8 flex-none text-right text-[11px] text-[var(--ad-text-2)] tabular-nums">
                {market.outcomeB.percent}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </li>
  );
}
