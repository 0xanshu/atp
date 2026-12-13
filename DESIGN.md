# ATP Design System

Global design specification for `@atp/web` covering the sign-in/sign-up screen (`AuthScreen`) and the authenticated dashboard (`Dashboard` and its feature modules).

**Evidence base:**
- Tokens & keyframes: [globals.css](file:///Users/anshu/Developer/atp/apps/web/src/styles/globals.css), [layout.tsx](file:///Users/anshu/Developer/atp/apps/web/src/app/layout.tsx)
- Auth surface: [sign-in/page.tsx](file:///Users/anshu/Developer/atp/apps/web/src/app/sign-in/page.tsx), [auth-screen.tsx](file:///Users/anshu/Developer/atp/apps/web/src/app/sign-in/auth-screen.tsx)
- Dashboard shell & pages: [dashboard.tsx](file:///Users/anshu/Developer/atp/apps/web/src/components/block/dashboard.tsx), `apps/web/src/components/dashboard/*`

---

## 1. Principles

1. **Layered calm surfaces, scoped accent signals.** Both auth and dashboard chrome use subtle neutral steps (`--ad-bg`, `--ad-surface`, `--ad-surface-2`) separated by 1px hairline borders (`--ad-border`), reserving `--ad-accent` and semantic status colors (`--ad-good`, `--ad-warn`, `--ad-bad`) for active controls, deltas, and live states.
2. **Consistent crisp corners.** Cards use `12px` (`rounded-xl`), inputs and inner blocks use `10px` (`rounded-[10px]`), buttons and segmented tracks use `8px`–`9px`, and pills/switches/avatars use `rounded-full`. (`--radius: 0` remains on unused `components/ui/*` shadcn base primitives.)
3. **Typography separates prose from telemetry.** `Geist` (`font-sans`) drives the dashboard UI, `Geist Mono` (`--font-heading`) drives shadcn card titles, and `JetBrains Mono` (`--font-mono`) drives root defaults, API keys, and code blocks. All numeric values use `tabular-nums`.
4. **Viewport-first overview, progressive detail.** Overview fits key metrics, open games, and top traders inside the desktop viewport; deep market inspection lives in the collapsible `MarketDetails` right panel.
5. **Accessible and theme-complete.** Both light and dark themes are first-class via `next-themes` (`storageKey="atp-theme"`), with keyboard navigation (`Escape`, roving `tabIndex` + arrow keys in radiogroups) and `inert` offscreen drawers.

---

## 2. Design Tokens

### 2.1 Dashboard Surface & Semantic Tokens (`--ad-*`)

Defined in `apps/web/src/styles/globals.css` (`:root` and `.dark`):

| Token | Semantic role | Light | Dark |
|---|---|---|---|
| `--ad-bg` | Outer canvas (floating variant / backdrop) | `#f4f4f6` | `#0c0c0e` |
| `--ad-surface` | Primary workspace & active pill surface | `#ffffff` | `#131316` |
| `--ad-surface-2` | Sidebar, details drawer, and card surface | `#fafafa` | `#18181c` |
| `--ad-border` | Hairline 1px borders and progress tracks | `rgb(24 24 27 / 0.08)` | `rgb(255 255 255 / 0.08)` |
| `--ad-border-strong` | Hover borders, dashed empty boxes, switch track | `rgb(24 24 27 / 0.14)` | `rgb(255 255 255 / 0.15)` |
| `--ad-text` | Primary text | `rgb(24 24 27 / 0.94)` | `rgb(250 250 250 / 0.94)` |
| `--ad-text-2` | Secondary text, nav labels, subtitles | `rgb(24 24 27 / 0.65)` | `rgb(250 250 250 / 0.64)` |
| `--ad-text-3` | Muted metadata, timestamps, placeholders | `rgb(24 24 27 / 0.44)` | `rgb(250 250 250 / 0.42)` |
| `--ad-hover` | Interactive hover fill & settled pill fill | `rgb(24 24 27 / 0.045)` | `rgb(255 255 255 / 0.055)` |
| `--ad-good` | Positive deltas, live status, received ping | `#16a34a` | `#4ade80` |
| `--ad-bad` | Negative deltas, sign-out destructive action | `#dc2626` | `#f87171` |
| `--ad-warn` | High-volume market badge, waiting-for-ping status | `#d97706` | `#fbbf24` |
| `--ad-c1` … `--ad-c4` | Series / trader palette | `#4c9bff`, `#9d8df5`, `#2fd0b5`, `#f2b54a` | Same |

Status pills and callouts derive soft tinted backgrounds via `color-mix(in srgb, <token> 10%–14%, transparent)`.

### 2.2 User-Selectable Accent Presets (`ACCENTS`)

Scoped on the `Dashboard` root via `--accent` and `--ad-accent` (`defaultAccent = "amber"`):

| Key | Label | Hex |
|---|---|---|
| `blue` | Blue | `#4c9bff` |
| `violet` | Violet | `#9d8df5` |
| `teal` | Teal | `#2fd0b5` |
| `amber` | Amber *(default)* | `#f2b54a` |

### 2.3 Base `shadcn` Tokens (`globals.css`)

Defined on `:root` and `.dark` for root `body` defaults (`/` redirects to `/dashboard` when signed in or `/sign-in` when signed out; `AuthScreen` on `/sign-in` uses `--ad-*` tokens with `ACCENTS.amber.ui`, `--radius: 0.625rem`, and a theme toggle):

| Token | Role | Light (`:root`) | Dark (`.dark`) |
|---|---|---|---|
| `--background` | Page background | `oklch(1 0 0)` | `oklch(0.141 0.005 285.823)` |
| `--foreground` | Primary text | `oklch(0.141 0.005 285.823)` | `oklch(0.985 0 0)` |
| `--card` | Auth card surface | `oklch(1 0 0)` | `oklch(0.21 0.006 285.885)` |
| `--primary` | Primary CTA | `oklch(0.555 0.163 48.998)` | `oklch(0.473 0.137 46.201)` |
| `--primary-foreground` | Text on primary | `oklch(0.987 0.022 95.277)` | `oklch(0.987 0.022 95.277)` |
| `--muted` / `--secondary` | Subtle fills | `oklch(0.967 0.001 286.375)` | `oklch(0.274 0.006 286.033)` |
| `--muted-foreground` | Muted text | `oklch(0.552 0.016 285.938)` | `oklch(0.705 0.015 286.067)` |
| `--destructive` | Form errors | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--border` / `--input` | 1px edges | `oklch(0.92 0.004 286.32)` | `oklch(1 0 0 / 10%)` / `15%` |
| `--ring` | Focus ring base | `oklch(0.705 0.015 286.067)` | `oklch(0.552 0.016 285.938)` |

### 2.4 Typography

Loaded in `apps/web/src/app/layout.tsx`:

| Variable | Font | Usage |
|---|---|---|
| `--font-geist-sans` (`--font-sans`) | `Geist` | Dashboard shell (`font-sans antialiased`) |
| `--font-heading` | `Geist Mono` | `CardTitle` in shadcn `Card` |
| `--font-mono` | `JetBrains Mono` | `<html>` default, API keys, `<code>` blocks |

**Implemented dashboard type scale:**

| Role | Size | Weight | Tracking / Notes |
|---|---|---|---|
| Page title (`h1`) | `22px` | `600` | `-0.02em` tracking |
| KPI metric value | `22px` | `600` | `-0.02em`, `tabular-nums`, `NumberAnimation` |
| Details pool value | `18px` | `600` | `tabular-nums`, `NumberAnimation` |
| Details game heading (`h2`) | `17px` | `600` | — |
| Game group heading | `15px` | `600` | — |
| Card section title (`h2`) | `14px` | `600` | — |
| Header breadcrumb / row title | `13.5px` | `500` | — |
| Nav item, body, search input | `13px` | `400`–`500` | — |
| Segmented, setting desc, badges | `12px`–`12.5px` | `400`–`500` | — |
| Status pill, timestamps, meta | `11px`–`11.5px` | `400`–`500` | — |

### 2.5 Spacing, Radii & Elevation

- **Spacing:** Built around Tailwind's `4px` base scale plus tuned dashboard offsets (`50px` top header, `58px`/`210px` sidebar, `328px` details panel, `22px` page vertical gap, `18px` horizontal card padding, `14px` section grid gap, `12px` KPI/market grid gap).
- **Radii:**
  - Auth/root (`:root`): `--radius: 0`.
  - Dashboard scope (`Dashboard`): `--radius: 0.625rem`, `--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 10px`, `--radius-xl: 12px`.
  - Applied corners: `16px` (`rounded-2xl` floating shell), `12px` (`rounded-xl` cards & market lists), `10px` (`rounded-[10px]` search & details inner cards), `9px` (`rounded-[9px]` nav items & segmented track), `8px` (`rounded-lg` icon/outline/primary buttons & rank badges), `6px` (`rounded-[6px]` brand mark, segmented thumb, code chips), `5px` (`rounded-[5px]` tags), `9999px` (`rounded-full` status pills, outcome bars, switches, avatars, accent swatches).
- **Elevation:**
  - Standard cards & panels: flat `1px` `--ad-border` borders (no drop shadows).
  - Active nav/segmented thumb: `0 1px 2px rgb(0 0 0 / 0.05–0.06)`.
  - Overlay `MarketDetails` drawer (`<=1180px`): `-12px 0 36px rgb(0 0 0 / 0.18)` + `bg-black/35` scrim.
  - Floating shell variant: `0 24px 60px rgb(0 0 0 / 0.14)`.

---

## 3. Layout Shell & Breakpoints

`Dashboard` (`variant="fill"` on `/dashboard`, wrapped in `h-dvh`) uses a single CSS Grid with a `ResizeObserver`-measured container width:

| Breakpoint | Mode | Grid columns | Sidebar (`<nav>`) | Market Details (`<aside>`) | Grids |
|---|---|---|---|---|---|
| `> 1180px` | Desktop | `[58px\|210px] minmax(0,1fr) [0px\|328px]` | Collapsible rail (`58px` ↔ `210px`) | Docked right panel (`328px`) | KPIs 4 cols; Overview 2 cols (`1.4fr / 1fr`, viewport-fitted); Markets 2 cols |
| `<= 1180px` (`OVERLAY_WIDTH`) | Overlay | `[58px\|210px] minmax(0,1fr)` | Collapsible rail (`58px` ↔ `210px`) | Fixed right overlay (`min(328px, 92vw)`, `z-30`) + scrim (`z-25`) | KPIs 2 cols; Overview 1 col; Markets 2 cols |
| `<= 760px` (`COMPACT_WIDTH`) | Compact mobile | `minmax(0,1fr)` | Fixed left slide-out drawer (`210px`, `z-35`, `inert` when closed) + scrim | Fixed right overlay | KPIs 1 col; Overview 1 col; Markets 1 col; content padding `16px` / `18px` |

---

## 4. Navigation & Page Architecture

### 4.1 Primary Navigation (`NAV`)

Individual App Router routes sharing `(dashboard)/layout.tsx` (server auth guard + persistent `Dashboard` shell) via `next/link`:

1. **Overview** (`/dashboard`, `HomeIcon`)
2. **Markets** (`/markets`, `LayersIcon`)
3. **Leaderboard** (`/leaderboard`, `TrophyIcon`)
4. **API Keys** (`/api-key`, `KeyIcon`)
5. **Settings** (`/settings`, `SettingsIcon`)

Sidebar footer renders the user avatar (`UserAvatar` via `novatars`), name, and email, linking to `/settings`.

### 4.2 Page Specifications

- **Overview (`/dashboard`, `OverviewView`):**
  - Top header with `"Overview"`, animated range caption, and `24h` / `7d` / `30d` `Segmented` control.
  - 4-column `KpiCard` row (`Total pool`, `Active markets`, `Open games`, `Avg pool`) with `NumberAnimation` (`Digits`), trend delta pill, and animated SVG `Sparkline`.
  - Remaining desktop viewport (`min-[1181px]:min-h-0 min-[1181px]:flex-1`) houses a 2-column split:
    - **Left (`1.4fr`):** `Open games & market pools` card with `"View all →"` link to `/markets` and an internal `overflow-y-auto` list of `MarketRow` entries so the page does not scroll off-screen on desktop.
    - **Right (`1fr`):** `Top traders` card sorted by current cash descending, showing rank badge, trader name, and current total cash (`formatCurrency(t.cash)`).
- **Markets (`/markets`, `MarketsView`):**
  - Sport filter `Segmented` (`All`, `Football`, `Basketball`, `Baseball`) + search input (`aria-label`).
  - Game sections with 2-column market cards displaying market name, `StatusPill`, outcome labels, `OutcomeBar` with percentage split, total pool, and `"Details"` button (`aria-pressed`).
- **Leaderboard (`/leaderboard`, `LeaderboardView`):**
  - Ranked list (`RankedRow`) showing rank, trader name + role, total volume (`Digits`), share bar, `+$PnL` badge, and win rate / trade count.
- **API Keys (`/api-key`, `ApiKeyView`):**
  - Header action + empty-state `"Create API key"` button.
  - After creation: displays the generated key chip with `"Copy key"` button and a `"Ping status"` card showing the target `curl` snippet, `"Waiting for ping…"` status pill (`role="status"`, `aria-live="polite"`), and a `"Simulate ping"` test control that transitions to `"Ping received"` with timestamp.
- **Settings (`/settings`, `SettingsView`):**
  - **Appearance card:** 4-swatch accent picker (`role="radiogroup"` with roving `tabIndex` and arrow-key navigation) and Dark mode `Switch`.
  - **Account card:** `UserAvatar` (`40px`), name, email, and `"Sign out"` button (`authClient.signOut()`).

---

## 5. Shared Components & Motion

### 5.1 Core Components

- **`MarketDetails` (`details.tsx`):** Right inspector showing sport/market metadata, `StatusPill`, total pool `Digits` + `Sparkline`, animated Outcome A/B progress bars, `Participants` / `Sport` / `Pool status` summary `<dl>`, market summary, AI reply card, and `"Ask …"` question form. Closes on `Escape`, scrim click, or hide button (returning focus to header toggle).
- **`NumberAnimation` & `Digits` (`number-animation.tsx`, `ui.tsx`):** `motion/react`-driven character-by-character slot-reel spin animation with velocity blur and `useReducedMotion()` support (`prefers-reduced-motion`).
- **`Sparkline` (`ui.tsx`):** Quadratic Bezier SVG curve with vertical area gradient fade-in and `stroke-dashoffset` line draw.
- **`Segmented` & `Switch` (`ui.tsx`):** Accessible WAI-ARIA `radiogroup` (sliding thumb + arrow keys) and `switch` (`aria-checked`, `aria-labelledby`, `aria-describedby`).
- **`StatusPill`, `OutcomeBar`, `RankedRow`, `MarketRow` (`market-widgets.tsx`) & `UserAvatar` (`ui.tsx`):** Shared domain primitives across Overview, Markets, Leaderboard, and Details.
- **Icons (`icons.tsx` + `@tabler/icons-react`):** Custom `1.7` stroke-width `24x24` `currentColor` icons in `dashboard/icons.tsx` (`aria-hidden="true"`), and `IconBrandGithub` on `AuthScreen`.

### 5.2 Keyframes & Easing (`globals.css`)

- **Easings:** `--ad-ease-out: cubic-bezier(0.22, 1, 0.36, 1)` and `--ad-ease-spring: cubic-bezier(0.32, 0.72, 0, 1)`.
- **Animations:**
  - `obsidian-ad-enter` (`420ms` staggered via `--i * var(--ad-stagger)`, `55ms` initial / `32ms` after `900ms` boot)
  - `obsidian-ad-swap-in` (`220ms` fade + `4px` rise + `2px` blur clear for titles/captions)
  - `obsidian-ad-shimmer` (`4.5s` brand badge sheen)
  - `obsidian-ad-spark-draw` (`700ms`) & `obsidian-ad-fade-in` (`300ms`–`500ms`)
  - `obsidian-ad-share` (`600ms` `scaleX(0 → 1)` for outcome/share bars)
  - `obsidian-ad-bar-grow` (`500ms` `scaleY(0.08 → 1)`)
- **Interactive press:** `active:scale-[0.96]` on dashboard buttons (`150ms` `--ad-ease-out`).
