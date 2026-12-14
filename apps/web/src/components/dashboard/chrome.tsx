"use client";

import Link from "next/link";
import type { CSSProperties, RefObject } from "react";
import { cn } from "~/lib/utils";
import type { DashboardPage, DashboardUser } from "./context";
import type { HomeIcon } from "./icons";
import { PanelIcon } from "./icons";
import {
  BrandMark,
  ICON_BUTTON_CLS,
  ThemeToggleButton,
  UserAvatar,
} from "./ui";

export type NavItem = {
  page: DashboardPage;
  href: string;
  label: string;
  Icon: typeof HomeIcon;
};

function navLabelCls(open: boolean) {
  return cn(
    "overflow-hidden text-ellipsis whitespace-nowrap transition-[opacity,transform] duration-200 ease-[var(--ad-ease-out)]",
    open
      ? "pointer-events-auto translate-x-0 opacity-100"
      : "pointer-events-none -translate-x-1 opacity-0",
  );
}

export function DashboardSidebar({
  navId,
  user,
  items,
  activeIndex,
  navOpen,
  compact,
  onNavigate,
}: {
  navId: string;
  user: DashboardUser;
  items: readonly NavItem[];
  activeIndex: number;
  navOpen: boolean;
  compact: boolean;
  onNavigate: () => void;
}) {
  return (
    <nav
      id={navId}
      inert={compact && !navOpen}
      className={cn(
        "relative z-20 flex h-full min-h-0 flex-col gap-2.5 overflow-visible border-r border-[var(--ad-border)] bg-[var(--ad-surface-2)] p-2.5",
        "max-[760px]:fixed max-[760px]:inset-y-0 max-[760px]:left-0 max-[760px]:z-35 max-[760px]:w-[210px] max-[760px]:transition-transform max-[760px]:duration-280 max-[760px]:ease-[var(--ad-ease-spring)]",
        navOpen
          ? "max-[760px]:translate-x-0"
          : "max-[760px]:-translate-x-full",
      )}
      aria-label="Primary"
      data-expanded={navOpen}
    >
      <Link
        href="/dashboard"
        className="relative flex h-[38px] w-full cursor-pointer items-center justify-start gap-2.5 rounded-[9px] px-[9px] text-left font-semibold text-[var(--ad-text)] transition-transform duration-150 ease-[var(--ad-ease-out)] active:scale-[0.96]"
        aria-label="ATP overview"
        onClick={onNavigate}
      >
        <BrandMark />
        <span className={cn("text-[13px]", navLabelCls(navOpen))} aria-hidden="true">
          ATP
        </span>
      </Link>

      <div
        className="relative mt-1 flex-1"
        style={{ "--active": Math.max(0, activeIndex) } as CSSProperties}
      >
        <span
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-[38px] translate-y-[calc(var(--active,0)*42px)] rounded-[9px] border border-[var(--ad-border)] bg-[var(--ad-surface)] shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition-[transform,opacity] duration-280 ease-[var(--ad-ease-spring)]",
            activeIndex < 0 && "opacity-0",
          )}
          aria-hidden="true"
        />
        <ul className="flex flex-col gap-1">
          {items.map(({ page: target, href, label, Icon }, i) => {
            const active = i === activeIndex;
            return (
              <li key={target}>
                <Link
                  href={href}
                  title={navOpen ? undefined : label}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={cn(
                    "relative flex h-[38px] w-full cursor-pointer items-center justify-start gap-2.5 rounded-[9px] px-[9px] text-left transition-[transform,background-color,color] duration-150 ease-[var(--ad-ease-out)] active:scale-[0.96]",
                    active
                      ? "font-medium text-[var(--ad-text)]"
                      : "text-[var(--ad-text-2)] hover:bg-[var(--ad-hover)] hover:text-[var(--ad-text)]",
                  )}
                >
                  <Icon size={19} strokeWidth={1.7} className="flex-none" />
                  <span
                    className={cn("text-[13px]", navLabelCls(navOpen))}
                    aria-hidden="true"
                  >
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <Link
        href="/settings"
        title={navOpen ? undefined : `${user.name} · Settings`}
        aria-label={`${user.name}, account settings`}
        onClick={onNavigate}
        className="relative mt-auto flex h-11 w-full cursor-pointer items-center justify-start gap-2.5 rounded-[9px] px-2 text-left text-[var(--ad-text-2)] transition-[transform,background-color,color] duration-150 ease-[var(--ad-ease-out)] hover:bg-[var(--ad-hover)] hover:text-[var(--ad-text)] active:scale-[0.96]"
      >
        <UserAvatar avatarSvg={user.avatarSvg} size={22} className="flex-none" />
        <span
          className={cn("flex flex-col leading-[1.25]", navLabelCls(navOpen))}
          aria-hidden="true"
        >
          <span className="text-[12.5px] font-medium text-[var(--ad-text)]">
            {user.name}
          </span>
          <span className="text-[11px] text-[var(--ad-text-3)]">
            {user.email}
          </span>
        </span>
      </Link>
    </nav>
  );
}

export function DashboardHeader({
  navId,
  detailsId,
  title,
  navOpen,
  hasDetails,
  detailsVisible,
  reopenRef,
  onToggleNav,
  onShowDetails,
}: {
  navId: string;
  detailsId: string;
  title: string;
  navOpen: boolean;
  hasDetails: boolean;
  detailsVisible: boolean;
  reopenRef: RefObject<HTMLButtonElement | null>;
  onToggleNav: () => void;
  onShowDetails: () => void;
}) {
  return (
    <header
      className="flex h-[50px] flex-none items-center gap-2.5 border-b border-[var(--ad-border)] px-4 opacity-0 animate-[obsidian-ad-enter_420ms_var(--ad-ease-out)_both] [animation-delay:calc(var(--i,0)*var(--ad-stagger,55ms))]"
      style={{ "--i": 0 } as CSSProperties}
    >
      <button
        type="button"
        title={navOpen ? "Collapse sidebar" : "Expand sidebar"}
        aria-label="Sidebar"
        aria-expanded={navOpen}
        aria-controls={navId}
        onClick={onToggleNav}
        className={ICON_BUTTON_CLS}
      >
        <PanelIcon side="left" open={navOpen} size={15} />
      </button>
      <span className="text-[13.5px] font-medium text-[var(--ad-text)]">
        <span
          key={title}
          className="inline-block animate-[obsidian-ad-swap-in_220ms_var(--ad-ease-out)_both]"
        >
          {title}
        </span>
      </span>
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggleButton />
        {hasDetails && (
          <button
            ref={reopenRef}
            type="button"
            title="Show market details"
            inert={detailsVisible}
            aria-label="Show market details"
            aria-expanded={detailsVisible}
            aria-controls={detailsId}
            onClick={onShowDetails}
            className={cn(
              ICON_BUTTON_CLS,
              "transition-[transform,background-color,color,opacity]",
              detailsVisible && "pointer-events-none w-0 overflow-hidden opacity-0",
            )}
          >
            <PanelIcon side="right" size={15} />
          </button>
        )}
      </div>
    </header>
  );
}
