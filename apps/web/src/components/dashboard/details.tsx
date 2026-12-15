"use client";

import { useState, type CSSProperties, type RefObject } from "react";
import { cn } from "~/lib/utils";
import { useDashboard } from "./context";
import type { AtpMarketItem } from "./data";
import { CloseIcon, PanelIcon, SendIcon } from "./icons";
import { StatusPill } from "./market-widgets";
import { Digits } from "./number-animation";
import { ICON_BUTTON_CLS, Sparkline, formatCurrency } from "./ui";

export type Phase = "in" | "out" | "pre";

const ASSISTANT_NAME = "ATP Analyst";

export function MarketDetails({
  market,
  phase,
  open,
  visible,
  panelRef,
  hideRef,
  onHide,
}: {
  market: AtpMarketItem;
  phase: Phase;
  open: boolean;
  visible: boolean;
  panelRef: RefObject<HTMLElement | null>;
  hideRef: RefObject<HTMLButtonElement | null>;
  onHide: () => void;
}) {
  const { uid } = useDashboard();
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setReply(
      `${market.game} (${market.name}) currently has ${formatCurrency(market.totalPool)} in the pool across ${market.participants} participants. ${market.outcomeA.label} leads at ${market.outcomeA.percent}% vs ${market.outcomeB.label} at ${market.outcomeB.percent}%.`,
    );
    setQuestion("");
  }

  return (
    <aside
      ref={panelRef}
      id={`${uid}-details`}
      className={cn(
        "flex h-full min-w-0 flex-col overflow-hidden border-l border-[var(--ad-border)] bg-[var(--ad-surface-2)]",
        "max-[1180px]:fixed max-[1180px]:inset-y-0 max-[1180px]:right-0 max-[1180px]:z-30 max-[1180px]:w-[min(328px,92vw)] max-[1180px]:shadow-[-12px_0_36px_rgb(0_0_0/0.18)] max-[1180px]:transition-transform max-[1180px]:duration-280 max-[1180px]:ease-[var(--ad-ease-spring)]",
        open ? "max-[1180px]:translate-x-0" : "max-[1180px]:translate-x-full",
      )}
      data-open={open}
      data-phase={phase}
      inert={!visible}
      aria-label="Market details"
    >
      <header
        className="flex h-[50px] flex-none items-center justify-between border-b border-[var(--ad-border)] px-3.5 opacity-0 animate-[obsidian-ad-enter_420ms_var(--ad-ease-out)_both] [animation-delay:calc(var(--i,0)*var(--ad-stagger,55ms))]"
        style={{ "--i": 0 } as CSSProperties}
      >
        <span className="text-[13px] font-medium">Market Details</span>
        <button
          ref={hideRef}
          type="button"
          title="Hide details"
          aria-label="Hide details"
          onClick={onHide}
          className={ICON_BUTTON_CLS}
        >
          <PanelIcon side="right" open size={15} />
        </button>
      </header>

      <div
        className={cn(
          "flex flex-1 flex-col gap-3.5 overflow-y-auto p-4 transition-[opacity,transform] duration-150 ease-[var(--ad-ease-out)]",
          phase === "out" && "translate-y-1 opacity-0",
          phase === "pre" && "-translate-y-1 opacity-0 transition-none",
        )}
      >
        <div>
          <div className="flex gap-1.5 text-[11.5px] text-[var(--ad-text-3)]">
            <span>{market.sport}</span>
            <span>·</span>
            <span>{market.name}</span>
          </div>
          <h2 className="mt-1 mb-2 text-[17px] font-semibold">{market.game}</h2>
          <div className="flex items-center gap-2">
            <StatusPill status={market.status} />
            <span className="text-[11.5px] text-[var(--ad-text-3)]">
              Updated {market.updatedAt}
            </span>
          </div>
        </div>

        <section className="flex flex-col gap-2.5 rounded-[10px] border border-[var(--ad-border)] bg-[var(--ad-surface)] px-3.5 py-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] text-[var(--ad-text-2)]">
              Total pool
            </span>
            <Digits
              value={formatCurrency(market.totalPool)}
              className="text-[18px] font-semibold"
            />
          </div>
          <Sparkline data={market.volumeTrend} width={220} height={42} />
        </section>

        <MarketOutcomeSplit market={market} />
        <MarketMetadataGrid market={market} />

        <p className="m-0 text-[12.5px] leading-[1.5] text-[var(--ad-text-2)]">
          {market.summary}
        </p>

        {reply && (
          <div className="rounded-[10px] border border-[color-mix(in_srgb,var(--ad-accent)_25%,transparent)] bg-[color-mix(in_srgb,var(--ad-accent)_10%,var(--ad-surface))] px-3 py-2.5 text-[12.5px] leading-[1.45]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--ad-accent)]">
              <span>{ASSISTANT_NAME}</span>
              <button
                type="button"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-[var(--ad-text-2)] hover:bg-[var(--ad-hover)] hover:text-[var(--ad-text)] active:scale-[0.96]"
                aria-label="Clear reply"
                onClick={() => setReply(null)}
              >
                <CloseIcon size={12} />
              </button>
            </div>
            <p className="mt-1 mb-0">{reply}</p>
          </div>
        )}
      </div>

      <form
        className="flex items-center gap-2 border-t border-[var(--ad-border)] px-3 py-2.5"
        onSubmit={ask}
      >
        <input
          type="text"
          aria-label={`Ask ${ASSISTANT_NAME} about this pool`}
          className="h-[34px] min-w-0 flex-1 rounded-lg border border-[var(--ad-border)] bg-[var(--ad-surface)] px-2.5 text-[12.5px] text-[var(--ad-text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ad-accent)]"
          placeholder={`Ask ${ASSISTANT_NAME} about this pool…`}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button
          type="submit"
          className="inline-flex size-[34px] cursor-pointer items-center justify-center rounded-lg bg-[var(--ad-accent)] text-white transition-transform duration-150 active:scale-[0.96] disabled:cursor-default disabled:opacity-45"
          disabled={!question.trim()}
          aria-label="Send question"
        >
          <SendIcon size={14} />
        </button>
      </form>
    </aside>
  );
}

function MarketOutcomeSplit({ market }: { market: AtpMarketItem }) {
  const outcomes = [
    {
      outcome: market.outcomeA,
      color: "var(--ad-accent)",
      animCls: "animate-[obsidian-ad-share_600ms_var(--ad-ease-out)_220ms_both]",
    },
    {
      outcome: market.outcomeB,
      color: "var(--ad-c2)",
      animCls: "animate-[obsidian-ad-share_600ms_var(--ad-ease-out)_280ms_both]",
    },
  ];

  return (
    <section className="flex flex-col gap-2.5 rounded-[10px] border border-[var(--ad-border)] bg-[var(--ad-surface)] px-3.5 py-3">
      <h3 className="m-0 text-[12px] font-semibold text-[var(--ad-text-2)]">
        Outcome split
      </h3>
      <div className="flex flex-col gap-2.5">
        {outcomes.map(({ outcome, color, animCls }, i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex justify-between text-[12px]">
              <span>{outcome.label}</span>
              <span className="font-medium tabular-nums">
                {outcome.percent}%
              </span>
            </div>
            <div className="h-[5px] overflow-hidden rounded-full bg-[var(--ad-border)]">
              <span
                className={cn(
                  "block h-full w-[calc(var(--share,0)*100%)] origin-left rounded-full bg-[var(--c,var(--ad-accent))]",
                  animCls,
                )}
                style={
                  {
                    "--share": outcome.percent / 100,
                    "--c": color,
                  } as CSSProperties
                }
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function MarketMetadataGrid({ market }: { market: AtpMarketItem }) {
  return (
    <dl className="m-0 grid grid-cols-3 gap-2 rounded-[10px] border border-[var(--ad-border)] bg-[var(--ad-surface)] px-3 py-2.5">
      <div>
        <dt className="text-[11px] text-[var(--ad-text-3)]">Participants</dt>
        <dd className="mt-0.5 text-[12.5px] font-medium tabular-nums">
          {market.participants}
        </dd>
      </div>
      <div>
        <dt className="text-[11px] text-[var(--ad-text-3)]">Sport</dt>
        <dd className="mt-0.5 text-[12.5px] font-medium">{market.sport}</dd>
      </div>
      <div>
        <dt className="text-[11px] text-[var(--ad-text-3)]">Pool status</dt>
        <dd className="mt-0.5 text-[12.5px] font-medium capitalize">
          {market.status.kind}
        </dd>
      </div>
    </dl>
  );
}
