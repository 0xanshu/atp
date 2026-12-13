"use client";

import { useTheme } from "next-themes";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { isSafeSvg } from "~/lib/avatar";
import { cn } from "~/lib/utils";
import { MoonIcon, SunIcon } from "./icons";
import { useHydrated } from "./number-animation";

export const ENTER_CLS =
  "opacity-0 animate-[obsidian-ad-enter_420ms_var(--ad-ease-out)_both] [animation-delay:calc(var(--i,0)*var(--ad-stagger,55ms))]";
export const CARD_CLS =
  "flex flex-col gap-4 rounded-xl border border-[var(--ad-border)] bg-[var(--ad-surface-2)] px-[18px] py-4";
export const ICON_BUTTON_CLS =
  "inline-flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-[var(--ad-text-2)] transition-[transform,background-color,color] duration-150 ease-[var(--ad-ease-out)] hover:bg-[var(--ad-hover)] hover:text-[var(--ad-text)] active:scale-[0.96]";
export const OUTLINE_BUTTON_CLS =
  "cursor-pointer rounded-lg border border-[var(--ad-border)] bg-[var(--ad-surface)] px-[11px] py-1.5 text-[12px] font-medium transition-[transform,border-color,color] duration-150 ease-[var(--ad-ease-out)] hover:border-[var(--ad-accent)] hover:text-[var(--ad-accent)] active:scale-[0.96] aria-[pressed=true]:border-[var(--ad-accent)] aria-[pressed=true]:text-[var(--ad-accent)]";

export function BrandMark() {
  return (
    <span
      className="relative size-5 flex-none overflow-hidden rounded-[6px] bg-[linear-gradient(135deg,var(--ad-accent),color-mix(in_srgb,var(--ad-accent)_45%,#111))] shadow-[inset_0_1px_1px_rgb(255_255_255/0.35)]"
      aria-hidden="true"
    >
      <span className="absolute -inset-[40%] bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.45)_50%,transparent_65%)] animate-[obsidian-ad-shimmer_4.5s_ease-in-out_infinite]" />
    </span>
  );
}

export function ThemeToggleButton() {
  const hydrated = useHydrated();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = hydrated && resolvedTheme === "dark";

  return (
    <button
      type="button"
      title={isDark ? "Light theme" : "Dark theme"}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={ICON_BUTTON_CLS}
    >
      {isDark ? <SunIcon size={15} /> : <MoonIcon size={15} />}
    </button>
  );
}

type SegOption<T extends string> = { id: T; label: ReactNode };

export function handleRadioGroupKeyDown<T>(
  event: KeyboardEvent<HTMLElement>,
  items: readonly T[],
  currentIndex: number,
  onSelect: (next: T) => void,
) {
  const step =
    event.key === "ArrowRight" || event.key === "ArrowDown"
      ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0;
  if (!step || items.length === 0) return;
  event.preventDefault();
  const nextIndex = (currentIndex + step + items.length) % items.length;
  onSelect(items[nextIndex]!);
  const radios =
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]");
  radios[nextIndex]?.focus();
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: readonly SegOption<T>[];
  value: T;
  onChange: (next: T) => void;
  className?: string;
}) {
  const index = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );

  return (
    <div
      className={cn(
        "relative grid grid-cols-[repeat(var(--n,3),minmax(0,1fr))] rounded-[9px] border border-[var(--ad-border)] bg-[var(--ad-surface-2)] p-[3px]",
        className,
      )}
      role="radiogroup"
      aria-label={label}
      onKeyDown={(e) =>
        handleRadioGroupKeyDown(e, options, index, (o) => onChange(o.id))
      }
      style={{ "--n": options.length, "--idx": index } as CSSProperties}
    >
      <span
        className="absolute inset-y-[3px] left-[3px] w-[calc((100%-6px)/var(--n,3))] translate-x-[calc(var(--idx,0)*100%)] rounded-[6px] border border-[var(--ad-border)] bg-[var(--ad-surface)] shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-transform duration-240 ease-[var(--ad-ease-spring)]"
        aria-hidden="true"
      />
      {options.map((o) => {
        const checked = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="relative z-[1] cursor-pointer px-3 py-[5px] text-[12.5px] font-medium whitespace-nowrap text-[var(--ad-text-2)] transition-colors aria-[checked=true]:text-[var(--ad-text)]"
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Sparkline({
  data,
  tone = "good",
  width = 220,
  height = 42,
}: {
  data: number[];
  tone?: "good" | "bad";
  width?: number;
  height?: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const [boxWidth, setBoxWidth] = useState(width);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (el.clientWidth > 0) setBoxWidth(el.clientWidth);
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) {
        setBoxWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * boxWidth,
    height - 3 - ((v - min) / (max - min || 1)) * (height - 8),
  ]);
  let line = `M ${pts[0]![0]!.toFixed(1)} ${pts[0]![1]!.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i]![0]! + pts[i + 1]![0]!) / 2;
    const my = (pts[i]![1]! + pts[i + 1]![1]!) / 2;
    line += ` Q ${pts[i]![0]!.toFixed(1)} ${pts[i]![1]!.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1]!;
  line += ` T ${last[0]!.toFixed(1)} ${last[1]!.toFixed(1)}`;
  const area = `${line} L ${boxWidth} ${height} L 0 ${height} Z`;

  return (
    <div ref={containerRef} className="w-full" style={{ height }}>
      <svg
        className="block size-full overflow-visible data-[tone=bad]:text-[var(--ad-bad)] data-[tone=good]:text-[var(--ad-good)]"
        data-tone={tone}
        viewBox={`0 0 ${boxWidth} ${height}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`g${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          className="opacity-0 animate-[obsidian-ad-fade-in_500ms_ease_400ms_forwards]"
          d={area}
          fill={`url(#g${id})`}
        />
        <path
          className="animate-[obsidian-ad-spark-draw_700ms_var(--ad-ease-out)_200ms_both]"
          d={line}
          pathLength={1}
          strokeDasharray={1}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <circle
          className="opacity-0 animate-[obsidian-ad-fade-in_300ms_ease_750ms_forwards]"
          cx={last[0]}
          cy={last[1]}
          r={2.6}
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  labelledBy,
  describedBy,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  labelledBy: string;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="relative h-[22px] w-10 cursor-pointer rounded-full bg-[var(--ad-border-strong)] transition-colors duration-180 aria-[checked=true]:bg-[var(--ad-accent)]"
      onClick={() => onChange(!checked)}
    >
      <span
        className={cn(
          "absolute top-[2px] left-[2px] size-[18px] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-transform duration-200 ease-[var(--ad-ease-spring)]",
          checked && "translate-x-[18px]",
        )}
      />
    </button>
  );
}

const AVATAR_SIZE_CLASS = {
  22: "size-[22px]",
  26: "size-[26px]",
  32: "size-8",
  40: "size-10",
} as const;

export function UserAvatar({
  avatarSvg,
  size,
  className,
}: {
  avatarSvg?: string;
  size: 22 | 26 | 32 | 40;
  className?: string;
}) {
  if (!avatarSvg || !isSafeSvg(avatarSvg)) {
    return (
      <span
        className={cn(
          "inline-block flex-none rounded-full bg-[var(--ad-accent)]",
          AVATAR_SIZE_CLASS[size],
          className,
        )}
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block flex-none overflow-hidden rounded-full bg-[var(--ad-accent)] [&>svg]:size-full",
        AVATAR_SIZE_CLASS[size],
        className,
      )}
      dangerouslySetInnerHTML={{ __html: avatarSvg }}
    />
  );
}

export function formatCurrency(n: number) {
  return `$${n.toLocaleString("en-US")}`;
}

export function PageLayout({
  title,
  subtitle,
  action,
  className,
  children,
}: {
  title: string;
  subtitle: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex max-w-[1120px] flex-col gap-[22px]",
        className,
      )}
    >
      <header
        className={cn(
          "flex flex-none flex-wrap items-end justify-between gap-3.5",
          ENTER_CLS,
        )}
        style={{ "--i": 1 } as CSSProperties}
      >
        <div>
          <h1 className="m-0 text-[22px] font-semibold tracking-[-0.02em]">
            {title}
          </h1>
          <p className="mt-1 mb-0 text-[13px] text-[var(--ad-text-2)]">
            {subtitle}
          </p>
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}
