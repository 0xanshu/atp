"use client";

import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useId, useState, type CSSProperties } from "react";
import {
  ACCENTS,
  useDashboard,
  type DashboardAccent,
} from "~/components/dashboard/context";
import { CheckIcon } from "~/components/dashboard/icons";
import { useHydrated } from "~/components/dashboard/number-animation";
import {
  CARD_CLS,
  ENTER_CLS,
  PageLayout,
  Switch,
  UserAvatar,
  handleRadioGroupKeyDown,
} from "~/components/dashboard/ui";
import { cn } from "~/lib/utils";
import { authClient } from "~/server/better-auth/client";

export function SettingsView() {
  const { user, accent, setAccent } = useDashboard();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const hydrated = useHydrated();
  const [signingOut, setSigningOut] = useState(false);
  const themeLabelId = useId();
  const themeDescId = useId();

  const isDark = hydrated && resolvedTheme === "dark";
  const accentKeys = Object.keys(ACCENTS) as DashboardAccent[];
  const accentIndex = Math.max(0, accentKeys.indexOf(accent));

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/sign-in");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <PageLayout
      title="Settings"
      subtitle="Appearance and account preferences."
    >
      <div className="flex flex-col gap-3.5">
        <section
          className={cn(CARD_CLS, ENTER_CLS)}
          style={{ "--i": 2 } as CSSProperties}
        >
          <header className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="m-0 text-[14px] font-semibold">Appearance</h2>
          </header>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ad-border)] pt-3">
            <div>
              <p className="m-0 text-[13.5px] font-medium">Accent color</p>
              <p className="mt-0.5 mb-0 text-[12px] text-[var(--ad-text-2)]">
                Highlights active navigation, charts, and controls.
              </p>
            </div>
            <div
              className="flex gap-2"
              role="radiogroup"
              aria-label="Accent color"
              onKeyDown={(e) =>
                handleRadioGroupKeyDown(e, accentKeys, accentIndex, setAccent)
              }
            >
              {accentKeys.map((key) => {
                const active = accent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={ACCENTS[key].label}
                    tabIndex={active ? 0 : -1}
                    className={cn(
                      "inline-flex size-[26px] cursor-pointer items-center justify-center rounded-full bg-[var(--swatch)] text-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)] transition-transform duration-150 active:scale-[0.96]",
                      active && "outline-2 outline-offset-2 outline-[var(--ad-text)]",
                    )}
                    style={{ "--swatch": ACCENTS[key].ui } as CSSProperties}
                    onClick={() => setAccent(key)}
                  >
                    {active && <CheckIcon size={12} strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ad-border)] pt-3">
            <div>
              <p id={themeLabelId} className="m-0 text-[13.5px] font-medium">
                Dark mode
              </p>
              <p
                id={themeDescId}
                className="mt-0.5 mb-0 text-[12px] text-[var(--ad-text-2)]"
              >
                Switch between light and dark surfaces.
              </p>
            </div>
            <Switch
              checked={isDark}
              labelledBy={themeLabelId}
              describedBy={themeDescId}
              onChange={(next) => setTheme(next ? "dark" : "light")}
            />
          </div>
        </section>

        <section
          className={cn(CARD_CLS, ENTER_CLS)}
          style={{ "--i": 2.5 } as CSSProperties}
        >
          <header className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="m-0 text-[14px] font-semibold">Account</h2>
          </header>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ad-border)] pt-3">
            <div className="flex items-center gap-2.5">
              <UserAvatar avatarSvg={user.avatarSvg} size={40} />
              <div>
                <p className="m-0 text-[13.5px] font-medium">{user.name}</p>
                <p className="mt-0.5 mb-0 text-[12px] text-[var(--ad-text-2)]">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-[color-mix(in_srgb,var(--ad-bad)_25%,transparent)] bg-[color-mix(in_srgb,var(--ad-bad)_10%,transparent)] px-[13px] py-[7px] text-[12.5px] font-medium text-[var(--ad-bad)] transition-transform duration-150 active:scale-[0.96] disabled:cursor-default disabled:opacity-45"
              disabled={signingOut}
              onClick={() => void handleSignOut()}
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
