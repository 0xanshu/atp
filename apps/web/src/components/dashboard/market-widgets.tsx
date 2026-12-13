"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "~/lib/utils";
import type { AtpMarketItem, AtpMarketStatus } from "./data";
import { ActivityIcon, CheckIcon, VolumeIcon } from "./icons";
import { OUTLINE_BUTTON_CLS, formatCurrency } from "./ui";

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
          "bg-[color-mix(in_srgb,var(--ad-accent)_72%,transparent)] transition-[width] duration-420 ease-[var(--ad-ease-out)]",
          showLabels && "flex items-center pl-2",
        )}
        style={{ width: `${outcomeA.percent}%` }}
      >
        {showLabels ? `${outcomeA.percent}%` : null}
      </span>
      <span
        className={cn(
          "border-l border-white/35 bg-[var(--ad-accent)] transition-[width] duration-420 ease-[var(--ad-ease-out)]",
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

export function MarketRow({
  market,
  selected,
  onOpen,
}: {
  market: AtpMarketItem;
  selected: boolean;
  onOpen: (id: string) => void;
}) {
  return (
    <li className="flex items-center gap-3.5 border-b border-[var(--ad-border)] px-4 py-3 transition-colors duration-150 last:border-b-0 hover:bg-[var(--ad-hover)]">
      <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
        <div className="flex items-center gap-2">
          <p className="m-0 text-[13.5px] font-medium">{market.game}</p>
          <span className="rounded-[5px] border border-[var(--ad-border)] bg-[var(--ad-surface)] px-1.5 py-[1px] text-[11px] text-[var(--ad-text-2)]">
            {market.name}
          </span>
        </div>
        <p className="m-0 text-[12px] text-[var(--ad-text-2)]">
          {market.outcomeA.label} ({market.outcomeA.percent}%) vs{" "}
          {market.outcomeB.label} ({market.outcomeB.percent}%) ·{" "}
          <span className="tabular-nums">
            {formatCurrency(market.totalPool)} pool
          </span>
        </p>
        <OutcomeBar
          outcomeA={market.outcomeA}
          outcomeB={market.outcomeB}
          className="h-1.5 max-w-[340px] rounded-full"
        />
      </div>
      <StatusPill status={market.status} />
      <button
        type="button"
        className={OUTLINE_BUTTON_CLS}
        aria-pressed={selected}
        aria-label={`Details for ${market.game} ${market.name}`}
        onClick={() => onOpen(market.id)}
      >
        Details
      </button>
    </li>
  );
}
