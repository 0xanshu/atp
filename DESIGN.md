# ATP Design System

Global rules for every web surface: dashboards, settings, lists, onboarding, and forms. This is not a page template.

**Evidence base:** the full auth screen and its shadcn `base-nova` tokens on branch `pr-1`. `main` contains only the scaffold sign-in button, without the form, state, or token evidence needed for this system. Values below are normalized from the `pr-1` implementation; exact CSS custom properties live in `apps/web/src/styles/globals.css`.

---

## 1. Principles

1. **Calm surfaces, loud signals.** Keep the canvas and cards quiet; reserve saturation for action, selection, and data.  
   *Rationale:* trading information needs the attention, not the chrome.
2. **Sharp geometry, soft separation.** Square corners and 1px rules do the structural work; shadows are only for floating layers.  
   *Rationale:* precise, tool-like, and easier to scan than decorative softness.
3. **Type carries hierarchy.** Sans for interface text, mono for headings and numbers.  
   *Rationale:* labels stay readable and figures align.
4. **One primary action per view.** Everything else is secondary, outline, ghost, or a link.  
   *Rationale:* fewer competing decisions means faster, safer actions.
5. **State is never implied.** Loading, disabled, error, success, and selection are visible and announced.  
   *Rationale:* financial and account actions require trust.

---

## 2. Design tokens

Use semantic tokens in components. Do not use raw hex values outside the token layer.

### 2.1 Color

Hex values are reference approximations of the `oklch()` values in `globals.css`. Both themes are first-class.

| Token | Semantic role | Light | Dark | Notes |
|---|---|---|---|---|
| `--background` | Canvas / page | `#ffffff` | `#09090b` | App background |
| `--card` | Surface / card | `#ffffff` | `#18181b` | Default panel |
| `--popover` | Raised surface | `#ffffff` | `#18181b` | Menus, popovers |
| `--foreground` | Primary text | `#09090b` | `#fafafa` | 19.9:1 / 19.1:1 |
| `--muted-foreground` | Secondary text | `#71717b` | `#9f9fa9` | 4.83:1 / 7.59:1 |
| `--primary` | Primary fill, selection fill | `#bb4d00` | `#973c00` | Warm orange; not safe as text in dark |
| `--primary-foreground` | Text on primary | `#fffbeb` | `#fffbeb` | 4.85:1 / 6.84:1 |
| `--primary-text` | Links, primary icons, markers | `#bb4d00` | `#fb9d59` | **New token**, 5.03:1 / 9.54:1 |
| `--secondary` | Neutral surface | `#f4f4f5` | `#27272a` | Secondary buttons |
| `--muted` | Sunken surface | `#f4f4f5` | `#27272a` | Tracks, headers, hover fill |
| `--accent` | Emphasis / selection | `#bb4d00` | `#973c00` | Currently duplicates primary |
| `--destructive` | Danger, errors | `#e7000b` | `#ff6467` | 4.77:1 / 6.89:1 on card |
| `--destructive-foreground` | Text on danger fill | `#ffffff` | `#09090b` | **New token**, 4.77:1 / 6.89:1 |
| `--success` | Success confirmation | `#2a7e4f` | `#6fd395` | **New token**, 5.01:1 / 10.83:1 |
| `--border` | Dividers, card edge | `#e4e4e7` | `#ffffff` 10% | 1px only |
| `--input` | Field border | `#e4e4e7` | `#ffffff` 15% | 1px only |
| `--focus` | Focus indicator | `#09090b` | `#fafafa` | **New token**; replaces low-contrast `ring` |
| `--ring` | Legacy ring | `#9f9fa9` | `#71717b` | Do not use for focus in light mode |
| `--overlay` | Modal scrim | `#09090b` 48% | `#000000` 64% | **New token**; floating layers |
| `--chart-1` | Comparison / benchmark | `#ffd230` | `#ffd230` | Warm ordinal palette |
| `--chart-2` | Secondary series | `#fe9a00` | `#fe9a00` |  |
| `--chart-3` | Tertiary series | `#e17100` | `#e17100` |  |
| `--chart-4` | Primary series | `#bb4d00` | `#bb4d00` |  |
| `--chart-5` | Baseline / muted series | `#973c00` | `#973c00` |  |

**Color rules**
- Entries marked **New token** are required additions; the rest map to the auth theme.
- Primary is for the main action, selected state, and key emphasis. One primary action per view or section.
- Use `--primary` for fills. Use `--primary-text` for links, icons, and non-text markers; `--primary` as text fails in dark mode.
- Danger is for destructive actions and errors only. Never use it for decoration or negative chart series without a sign or label. Error text is specified for card/background surfaces; on muted surfaces use foreground text with a danger icon.
- Destructive buttons use a solid danger fill and `--destructive-foreground`; do not use danger text on a danger-tinted fill.
- Success is only for confirmation. Never use it for primary actions.
- Charts use the warm ordinal palette. Status colors are separate from series colors.
- Never communicate meaning with color alone; pair with text, icon, or pattern.
- `accent` must not become a second brand hue. Until resolved, use it for selection emphasis only.

### 2.2 Typography

| Style | Font | Size / line-height | Weight | Use |
|---|---|---|---|---|
| `display` | Geist Mono | 48 / 52 | 500 | Rare hero statement |
| `h1` | Geist Mono | 36 / 42 | 500 | One page title |
| `h2` | Geist Mono | 30 / 38 | 500 | Major section |
| `h3` | Geist Mono | 24 / 32 | 500 | Subsection |
| `h4` | Geist Mono | 20 / 28 | 500 | Group or panel title |
| `h5` | Geist Mono | 16 / 24 | 500 | Card title |
| `body` | Geist Sans | 16 / 26 | 400 | Long-form and descriptions |
| `body-sm` | Geist Sans | 14 / 22 | 400 | Default interface text |
| `label` | Geist Sans | 14 / 20 | 500 | Field labels, navigation |
| `button` | Geist Sans | 14 / 20 | 500 | Button and tab labels |
| `caption` | Geist Sans | 12 / 18 | 400 | Metadata, helper text, timestamps |
| `overline` | Geist Sans | 12 / 16 | 500 | Section eyebrow; uppercase + 0.08em tracking |
| `data` | JetBrains Mono | 13 / 18 | 500 | Prices, percentages, IDs, tabular figures |

**Type rules**
- Use `font-variant-numeric: tabular-nums` for all aligned numbers. Use mono for figures, not paragraphs.
- Keep body measure at 45–65 characters; helper text at 45–60; headings under 32.
- Do not skip heading levels. One `h1` per page; card titles are `h5`.
- Weights: 400, 500, 600 only. Never use 700+ for interface text.
- Left-align text. Do not justify. Do not use all caps for sentences; only the `overline` style.
- Minimum text size is 12px. Never use 10px or 11px for interactive text.
- Use a single ellipsis character (`…`), not three periods.

### 2.3 Spacing

4px base unit. Use only these steps.

| Token | px | Typical use |
|---|---|---|
| `space-0` | 0 | Reset |
| `space-1` | 4 | Icon/text gaps, tight offsets |
| `space-2` | 8 | Label to input, inline gaps |
| `space-3` | 12 | Compact padding, button icon gap |
| `space-4` | 16 | Default gap, field spacing, card padding |
| `space-5` | 20 | Large control padding |
| `space-6` | 24 | Section gaps, large card padding, tablet gutter |
| `space-8` | 32 | Desktop gutter, section separation |
| `space-10` | 40 | Large control height |
| `space-12` | 48 | Page section |
| `space-16` | 64 | Major page section |
| `space-20` | 80 | Hero spacing |
| `space-24` | 96 | Maximum vertical separation |

Never use arbitrary spacing such as 3px or 7px. Borders do not count toward spacing.

### 2.4 Radii

| Token | Value | Use |
|---|---|---|
| `radius-none` | 0 | Default for cards, buttons, inputs, modals, menus |
| `radius-sm` | 0 | Nested square elements |
| `radius-md` | 0 | Controls |
| `radius-lg` | 0 | Cards, panels |
| `radius-xl` | 0 | Large surfaces |
| `radius-full` | 9999px | Circular icon buttons, avatars, status dots, toggle knobs only |

**Rule:** square corners are the signature. Do not introduce 4px, 8px, 12px, or 16px corners. Do not use pills for standard buttons, tabs, or cards.

### 2.5 Elevation

Borders first; shadows only for layers that float.

| Token | Value | Use |
|---|---|---|
| `elevation-0` | none | Page, cards, inputs, standard buttons |
| `elevation-1` | `0 0 0 1px color-mix(in oklch, var(--foreground) 10%, transparent)` | Card edge, grouped surface |
| `elevation-2` | `0 1px 3px rgb(0 0 0 / 0.10), 0 1px 2px -1px rgb(0 0 0 / 0.10)` | Sticky header, floating icon control |
| `elevation-3` | `0 12px 32px rgb(0 0 0 / 0.16), 0 2px 8px rgb(0 0 0 / 0.08)` | Popover, dropdown, toast |
| `elevation-4` | `0 24px 64px rgb(0 0 0 / 0.24)` | Modal, drawer |

- Cards use a 1px ring or border, not a shadow.
- Never rely on a shadow alone to separate two surfaces.
- In dark mode, keep the same geometry and raise shadow alpha by roughly 50%.
- Modal and toast shadows may pair with `--overlay`; cards may not.

### 2.6 Borders and separators

| Token | Width | Use |
|---|---|---|
| `--border` | 1px | Cards, dividers, table rules, toolbar edges |
| `--input` | 1px | Field borders |
| `--focus` | 2px | Focus outline only |
| `--primary-text` | 2px | Selected/active marker only |

- Default to 1px. Use 2px only for focus and selection markers.
- Never double a border with an edge shadow or a second border on the same edge.
- Separators span the container or inset by 16px; never use a separator as a section heading.
- Tables use horizontal rules only. No vertical grid lines.
- Dashed borders are reserved for drop targets; do not use them for disabled or empty states.

### 2.7 Breakpoints

| Token | Min width | Layout behavior |
|---|---|---|
| base | 0 | Single column; 16px page gutter |
| `sm` | 640px | 24px gutter; small two-column groups |
| `md` | 768px | Forms may use two columns; tables may scroll |
| `lg` | 1024px | Persistent sidebar; multi-column dashboards |
| `xl` | 1280px | Full content shell |
| `2xl` | 1536px | Wider gutters; content stays capped |

- Build mobile-first. Test at 320px, 768px, 1024px, and 1440px.
- Content shell max width: 1280px. Reading column: 720px. Form column: 384–480px. Modal widths: 480 / 640 / 800px.
- Page gutters: 16px base, 24px `sm`, 32px `lg`, 48px `2xl`.
- 12-column grid with 16px mobile and 24px desktop gaps.
- Vertical rhythm: 32px between mobile sections, 48px desktop; 16px between form fields; 8px between label and control; 6px between control and helper/error.

---

## 3. Typography rules

- Body and interface text: Geist Sans. Headings: Geist Mono. Numeric data: JetBrains Mono. Do not set body copy in mono.
- Line height: 1.05–1.15 for display, 1.2–1.3 for headings, 1.5–1.6 for body, 1.4 for UI labels.
- Headings should wrap at 2–3 lines maximum. Use balanced wrapping for short headings.
- Labels wrap at 1–2 lines. Do not truncate field labels; truncate only metadata with a tooltip or full-text access.
- Links use `--primary-text`, no underline by default, underline on hover and focus. Do not rely on color alone; include context or an icon when needed.
- Do not use letter-spacing except the `overline` style.
- Keep paragraph spacing at 16px. Do not use `<br>` for layout.
- Avoid long numeric strings in proportional text. Use `data` for amounts, prices, percentages, timestamps, and identifiers.
- At 200% zoom, text must remain readable and controls must not clip.

---

## 4. Layout rules

- **Grid:** 12 columns; content may span 3, 4, 6, 8, or 12. Do not create ad hoc column counts.
- **Max widths:** shell 1280px; reading content 720px; forms 384–480px; cards and panels fill their grid cell.
- **Page margins:** use the gutter scale in §2.6. Content never touches the viewport edge.
- **Vertical rhythm:** use the spacing scale only. A page section starts with 32px mobile / 48px desktop separation. Card grids use 16px mobile / 24px desktop gaps.
- **Page header:** title, optional one-line description, and actions on one row at `md` and above. Stack actions below the title on mobile.
- **Sticky elements:** only top bars and table headers may stick. Sticky elements need a solid surface and a 1px bottom border.
- **Mobile stacking:** multi-column layouts become one column below `md`; sidebars become a drawer or bottom navigation below `lg`; wide tables scroll horizontally or become stacked rows below `md`. Never hide a required action or value.
- **Forms:** single column by default. Two columns only at `md`+ and only for logically paired fields. Primary submit aligns left on mobile and right on desktop.
- **Reading order:** DOM order must match visual order. Do not use CSS order to rearrange content.
- **First viewport:** keep the page purpose, primary value, and primary action visible without scrolling when practical.
- **Overflow:** no horizontal page scroll at 320px. Use internal scroll for tables and code blocks.

---

## 5. Component rules

### 5.1 Shared interaction states

Every interactive component uses this state model, plus component-specific notes below.

| State | Visual rule | Behavior |
|---|---|---|
| Default | Token colors, 1px border where applicable | Ready |
| Hover | Darken/lighten surface by one step; no size change | Pointer only; never the sole cue |
| Focus-visible | 2px `--focus` outline + 2px offset; 3:1 minimum against adjacent colors | Always visible; never removed |
| Active / pressed | Darken one more step; optional 1px downward translate | Release returns to hover/default |
| Disabled | 50% opacity, muted surface, `cursor: not-allowed` | Not focusable; no hover response |
| Loading | Preserve size; spinner + progress label; `aria-busy="true"` | Block repeat submission; keep content |
| Error / invalid | Danger border + danger ring + text/icon message | Announce; keep user input; explain recovery |
| Selected / current | Primary or muted selected surface + 2px marker | Expose `aria-selected` / `aria-current` |

- Do not use opacity below 50% for disabled controls. Disabled text must remain readable.
- Do not use disabled controls to avoid validation. Prefer explaining what is missing.
- Loading is not disabled: it must still communicate progress. Use `aria-busy` and an accessible label.
- Focus rings must not be clipped by `overflow: hidden`. Add inset space when needed.

### 5.2 Buttons

**Variants**

| Variant | Use | Default | Hover | Active |
|---|---|---|---|---|
| `primary` | One main action per view | `--primary` bg, `--primary-foreground` text | Primary mixed 10% toward foreground | Mixed 16% toward foreground |
| `secondary` | Neutral action beside primary | `--secondary` bg, `--secondary-foreground` | Secondary + foreground 5% | Secondary + foreground 10% |
| `outline` | Secondary/OAuth/tertiary action | Transparent, 1px `--border` | `--muted` bg | `--muted` bg + darker border |
| `ghost` | Toolbar, icon, low-emphasis action | Transparent | `--muted` bg | `--muted` bg + foreground text |
| `destructive` | Destructive action | `--destructive` bg, `--destructive-foreground` text | Danger mixed 8% toward foreground | Danger mixed 14% toward foreground |
| `link` | Inline navigation | `--primary-text`, no underline | Underline | Underline + darker/lighter text |

**Sizes**

| Size | Height | Horizontal padding | Text | Icon | Use |
|---|---|---|---|---|---|
| `xs` | 24px | 8px | 12px | 12px | Dense icon actions only |
| `sm` | 28px | 10px | 13px | 14px | Dense toolbars |
| `md` | 32px | 10px | 14px | 16px | Default |
| `lg` | 36px | 12px | 14px | 16px | Comfortable desktop |
| `xl` | 40px | 16px | 14px | 16px | Form-first flows, primary CTA |
| `icon-*` | 24 / 28 / 32 / 36px square | — | — | 12 / 14 / 16 / 16px | Icon-only |

**Button rules**
- One `primary` per view or section. Use `outline` for OAuth and secondary paths.
- Labels are verb-first and specific: “Save changes”, “Create project”, “Delete market”. No “Submit”, “OK”, “Yes”, or “Click here”.
- Destructive buttons repeat the action: “Delete market”, not “Confirm”.
- Icon-only buttons need an `aria-label` and a tooltip. Decorative icons are `aria-hidden`.
- Loading: keep the label and width, add a 16px spinner, and use `aria-busy`. Do not swap copy to “Please wait…”.
- Error: buttons do not get an error color. Keep the error in the affected field or form summary; return the button to its default state after failure.
- Selected toggle: use the secondary surface with a `--primary-text` icon or indicator and `aria-pressed`.
- Disabled is reserved for temporarily unavailable actions; explain why nearby.
- Never place two primary buttons side by side. Never reduce focus visibility to fit a container.
- On coarse pointers, every button gets a minimum 44×44px hit area, even when visually smaller.

### 5.3 Inputs

**Variants**

| Variant | Use | Notes |
|---|---|---|
| Text | Names, emails, short values | Single line; `autocomplete` required |
| Password | Secrets | Provide a show/hide control with an accessible label |
| Search | Filtering | Leading search icon; optional clear action |
| Textarea | Long text | Minimum 96px height; vertical resize only |
| Select | Fixed options | Same shell as text input; chevron suffix |
| Checkbox / radio | Multiple / single choice | 16px control, 44px hit area, square mark for checkbox |
| Switch | Immediate on/off setting | Use only for instant settings, not form submission |

**Sizes**

| Size | Height | Padding | Text | Use |
|---|---|---|---|---|
| `sm` | 28px | 10px | 13px | Dense table/toolbar |
| `md` | 32px | 10px | 14px desktop / 16px mobile | Default |
| `lg` | 40px | 12px | 14px desktop / 16px mobile | Forms and onboarding |

**States**

| State | Rule |
|---|---|
| Default | 1px `--input` border, transparent or surface background |
| Hover | Border shifts toward foreground at 30% |
| Focus | Border `--focus` + 2px focus ring; do not move the field |
| Active | Same as focus; no transform |
| Filled | No color change; value remains foreground |
| Disabled | `--input` 50% fill, 50% opacity, no pointer events |
| Read-only | Muted surface, normal text, selectable, no focus ring |
| Loading | Spinner suffix; `aria-busy`; keep the value visible |
| Error | Danger border + danger ring; error text and icon below |
| Selected | Checkbox/radio use primary fill + check mark; never color alone |

**Input rules**
- Label above the field, always visible. Placeholder is an example, never the label.
- Required fields: mark optional fields `(optional)`; do not add asterisks to every required field.
- Input text is 16px on mobile to prevent zoom, 14px from `md` up.
- Error text replaces helper text; do not stack both.
- Preserve entered values after validation or server failure.
- Use `autocomplete` and the correct `type`/`inputmode` on every field.
- Do not validate while the user is typing before the first blur.
- On coarse pointers, inputs and controls are 44px tall or have a 44px hit area.

### 5.4 Labels, helper text, error text

| Element | Style | Placement | Rules |
|---|---|---|---|
| Label | `label`, 14/20, 500 | Above control, 8px gap | Always visible; `for`/`id` association |
| Helper | `body-sm`, muted | Below control, 6px gap | One or two short lines; max 60ch |
| Field error | `body-sm`, danger, icon | Below control, replaces helper | State the fix; one error per field |
| Form error | `body-sm`, danger, icon | Top of form, above fields | `role="alert"`; summarize and link to fields |
| Success | `body-sm`, success, check icon | Near the action or summary | `role="status"`; specific and persistent |
| Character count | `caption`, muted | Below control, right-aligned | Turns danger only when over limit |

- Do not prefix errors with “Error:”. The icon, color, and live region convey it.
- Error text must be programmatically associated via `aria-describedby` and `aria-invalid`.
- Do not place error text above the control or inside the placeholder.
- Keep errors to one sentence plus a recovery instruction.

### 5.5 Cards

**Variants**

| Variant | Use | Surface |
|---|---|---|
| Default | Standard content panel | `--card`, 1px ring, 16px padding |
| Compact | Dense lists, side panels | `--card`, 12px padding, `h5` title |
| Interactive | Whole card is a link | Default + hover/focus states |
| Selected | Chosen item in a set | 2px `--primary-text` ring, no fill change |
| Status | Carries an error/warning summary | Default + status icon and text |

**States**

| State | Rule |
|---|---|
| Default | Square, 1px `foreground/10` ring, no shadow |
| Hover | Only for interactive cards: border darkens, surface lifts to `--muted` at 30% |
| Focus | `focus-within` gets the standard 2px focus ring |
| Active | 1px press only on the card’s primary link, not the whole surface |
| Disabled | 50% opacity; no hover; remove interactive affordances |
| Loading | Skeleton blocks matching final content dimensions |
| Error | Danger 1px border + icon/label; do not rely on color |
| Selected | 2px `--primary-text` ring + `aria-selected` |

**Card rules**
- Card title `h5`; description `body-sm` muted; body `body-sm` or `body`.
- 16px internal spacing; 12px for compact. Footer separated by 1px border.
- No card shadows and no rounded corners. Separation comes from rings and spacing.
- Interactive cards must not swallow nested buttons. Use a title link with a stretched hit area, or separate actions.
- Never nest a card inside a card more than one level.

### 5.6 Modals

**Variants and sizes**

| Variant | Width | Use |
|---|---|---|
| Dialog | 480px | Short form or confirmation |
| Standard | 640px | Multi-field form or detail |
| Wide | 800px | Complex configuration |
| Destructive | 480px | Irreversible confirmation |
| Mobile | 100% width, full-height sheet | Below `sm` |

**Anatomy:** title (`h4`), optional description, body, footer with secondary then primary. Close control top-right. Footer actions right-aligned on desktop; stacked full-width on mobile.

**States**

| State | Rule |
|---|---|
| Default | `--overlay` scrim; `elevation-4`; square corners |
| Hover | Only controls inside the modal respond |
| Focus | Focus trapped inside; initial focus on title or first control |
| Active | Controls follow shared states; no drag gestures |
| Disabled | Disabled controls only; modal remains dismissible unless submitting |
| Loading | Keep shell and title; spinner in the primary action; block dismissal |
| Error | Inline summary at top of body; retain all input |
| Closed | Return focus to the trigger |

**Rules**
- Use modals for focused decisions, not primary navigation.
- Escape and overlay click close the modal unless a destructive request is in progress.
- One modal at a time. No nested modals.
- Maximum height: `85vh`; body scrolls internally, header/footer stay fixed.
- Destructive confirmation names the object and consequence; the destructive button repeats the verb.

### 5.7 Toasts

| Variant | Use | Icon / accent |
|---|---|---|
| Success | Background confirmation | Check, success color |
| Error | Failed async action | Alert, danger color |
| Info | Neutral update | Info, foreground |

**States:** entering (fade + 4px rise), visible, paused (hover/focus), exiting (fade). Max 3 visible; stack newest at the top. Desktop: top-right. Mobile: bottom, above the safe area.

**Rules**
- Auto-dismiss success/info after 5s; keep errors until dismissed.
- Pause the timer on hover or keyboard focus.
- One action maximum: “Retry”, “View”, or “Undo”.
- `role="status"` for success/info; `role="alert"` for errors.
- Never use a toast as the only place for a field error. Never toast every save.

### 5.8 Empty states

| Type | Content | Action |
|---|---|---|
| First use | What this area is for, one sentence | One primary “Create…” action |
| No results | What was searched, one sentence | “Clear filters” or adjust query |
| Error | What failed, one sentence | “Retry” |
| Permission | Why access is unavailable | “Request access” or “Back” |

- Centered, max width 480px. Icon 24–32px, muted. Title `h5`. Body `body-sm` muted, max 45ch.
- One primary action; optional secondary link. No decorative illustrations.
- Loading uses skeletons that match the eventual content, not a centered spinner.

### 5.9 Navigation

| Element | Size / style | Rules |
|---|---|---|
| Top bar | 56px mobile, 64px desktop | Solid surface, 1px bottom border |
| Sidebar | 240px expanded, 64px collapsed | Persistent at `lg`+; drawer below |
| Nav item | 36px mobile, 40px desktop | 14px label, 16px icon, 8px gap |
| Section label | `overline` muted | Uppercase, 12px, 0.08em tracking |
| Breadcrumb | `body-sm`; current page foreground | Separator `/`; no truncation of current page |
| Tabs | 32px track; 14px labels | Active tab uses surface + 1px edge, no shadow |

**States**

| State | Rule |
|---|---|
| Default | Muted text; transparent surface |
| Hover | Muted surface, foreground text |
| Focus | Standard 2px focus ring, inset if clipped |
| Active | Muted surface + foreground text + 2px `--primary-text` marker (left or bottom) |
| Disabled | 50% opacity; no pointer; explain via tooltip if needed |
| Loading | Skeleton items preserve final width and height |
| Error | Do not color entire nav items red; show a status dot + label |
| Selected | `aria-current="page"` on exactly one item |

- Order navigation by frequency, then settings/account last. No more than 7 primary items.
- Sidebar collapse preserves icons and accessible names. Do not hide labels without tooltips.
- Mobile: bottom navigation for 3–5 top-level destinations; drawer for the rest.
- Keyboard order follows visual order. Skip link is the first focusable element.
- Do not auto-collapse or reorder navigation based on user behavior.

### 5.10 Icons

- Use Tabler icons only. Sizes: 12, 14, 16, 20, 24px. Match the adjacent text size; default 16px.
- Use `currentColor`; never hard-code icon colors.
- Decorative icons are `aria-hidden="true"`. Icon-only controls require a visible tooltip and an accessible name.
- Do not use filled icons for standard interface actions; reserve filled marks for selected states or status.
- No emoji as interface icons. No custom illustrative icon sets.

---

## 6. Forms and feedback

### 6.1 Validation timing

| Moment | Behavior |
|---|---|
| Initial render | No errors. Mark optional fields; do not pre-validate empty fields. |
| First blur | Validate the field. Show one error if invalid. |
| Input after error | Revalidate on input; clear the error as soon as it becomes valid. |
| Before first blur | Do not show errors while typing. |
| Submit | Validate all fields. Focus the first invalid field and show a summary if more than one. |
| Server response | Map field errors to fields; show non-field errors at the top of the form. |
| Retry | Keep all input; clear only the previous error state. |

### 6.2 Error placement

- Field error below the field, 6px gap, associated with `aria-describedby`.
- Form-level summary at the top of the form, above the first field, with links to invalid fields.
- Global async errors (network, permission) at the top of the form or the affected region.
- One message per problem. Do not duplicate the same error at field and form level.
- Keep focus in the form; do not move it to the summary unless the summary is the only error location.

### 6.3 Success confirmation

- Persistent, specific confirmation near the action: “Changes saved.” / “Project created.”
- Use a toast only for background or non-blocking work.
- Use `role="status"` and a check icon. Do not rely on green alone.
- Do not auto-dismiss a confirmation that contains a next-step action.
- Never show “Success!” without saying what succeeded.

### 6.4 Loading behavior

- Disable the submit control immediately; keep its width and label, add a spinner, and set `aria-busy`.
- Lock the submitting form scope (fields, tabs, alternate submit paths). Do not lock the whole page.
- Show a spinner after 150ms if the operation is still pending; keep it visible for at least 300ms to avoid flicker.
- Use skeletons for content loading; reserve spinners for actions.
- Optimistic updates are allowed only when reversible. Provide rollback and an error message.
- Never replace the entire form with a loader. Preserve context and values.
- On completion, restore focus to a sensible place and announce the result.

---

## 7. Accessibility

| Requirement | Rule |
|---|---|
| Text contrast | 4.5:1 minimum for normal text; 3:1 for large text (18px+ / 14px bold+) |
| UI contrast | 3:1 for borders, icons, focus indicators, and meaningful graphics |
| Focus visibility | 2px `--focus` outline + 2px offset; visible on every surface and theme |
| Touch targets | 44×44px minimum; 24×24px absolute floor for dense pointer-only controls |
| Target spacing | At least 8px between adjacent targets |
| Keyboard order | Follows DOM/visual order; no positive `tabindex` |
| Keyboard support | Enter/Space activate; arrows navigate tabs, menus, and radio groups; Escape closes overlays |
| Modal focus | Trap focus; return focus to the trigger on close |
| Skip link | First focusable element; jumps to main content |
| Semantics | Native elements first; landmarks, headings, labels, and lists |
| Forms | Visible labels; `autocomplete`; `aria-invalid`; `aria-describedby`; announced errors |
| Color independence | Every status has text, icon, or pattern |
| Reduced motion | Honor `prefers-reduced-motion`; remove transforms and non-essential animation |
| Zoom / reflow | Usable at 200% zoom and 320px width without loss of content or function |
| Language | Set `lang`; mark language changes |
| Images | Meaningful `alt`; decorative images empty `alt` |

**Known token issues:** `--ring` is `#9f9fa9` in light mode (2.62:1) and is used at 50% opacity; it does not meet the 3:1 focus requirement. Use `--focus` at full opacity. `--primary` is only 2.81:1 against the dark canvas; use `--primary-text` for text and non-text indicators in dark mode.

---

## 8. Motion

| Token | Duration | Easing | Use |
|---|---|---|---|
| `motion-fast` | 150ms | `cubic-bezier(0.4, 0, 0.2, 1)` | Hover, color, border, press |
| `motion-base` | 200ms | `cubic-bezier(0, 0, 0.2, 1)` | Tabs, popovers, toasts in |
| `motion-slow` | 300ms | `cubic-bezier(0, 0, 0.2, 1)` | Modals, drawers |
| `motion-exit` | 120ms | `cubic-bezier(0.4, 0, 1, 1)` | Dismissals, overlays out |
| `motion-theme` | 350ms | `cubic-bezier(0.4, 0, 0.2, 1)` | Theme crossfade |
| `motion-spin` | 800ms | `linear` | Indeterminate spinner |
| `motion-skeleton` | 1600ms | `ease-in-out` | Skeleton pulse |

**Allowed to animate:** opacity, transform, color, background-color, border-color, box-shadow, clip-path.

**Not allowed:** width/height, top/left, blur filters, parallax, autoplay, bouncing, looping beyond loading indicators, or animated data updates.

- Press feedback is a maximum 1px downward translate; remove it under reduced motion.
- Do not animate page transitions or stagger content on load.
- Spinners and skeletons are the only infinite animations. Under reduced motion, use a static skeleton or a simple opacity fade.
- Theme changes may crossfade for 350ms; all other motion stops if reduced motion is requested.
- Motion must never be the only signal that an action succeeded or failed.

---

## 9. Content and voice

| Context | Rule | Example |
|---|---|---|
| Tone | Calm, direct, technical; no hype, no jokes, no emoji | “Changes saved.” |
| Capitalization | Sentence case for headings, labels, buttons, messages | “Account settings”, not “Account Settings” |
| Proper nouns | Preserve product and brand casing | “ATP”, “GitHub” |
| Buttons | Verb + object; 1–3 words; no terminal punctuation | “Save changes”, “Create project” |
| Primary action | Name the outcome, not the mechanism | “Publish market”, not “Submit” |
| Loading | Progressive verb + ellipsis | “Saving…”, “Loading markets…” |
| Errors | What happened + what to do; 1–2 sentences; no codes or blame | “Couldn't save changes. Check your connection and try again.” |
| Error codes | Secondary reference only, after the human message | “Reference: AUTH-402” |
| Success | Specific, past tense | “Project created.” |
| Empty state | State + next step | “No markets yet. Create one to get started.” |
| Confirmation | Question + consequence; destructive button repeats verb | “Delete this market? This can't be undone.” |
| Numbers | Locale-aware; tabular in tables; one consistent unit system | `1,240.50` |
| Dates / times | Locale-aware; relative under 24h; absolute with timezone when needed | “2 hours ago” / “12 Dec 2026, 14:30 UTC” |
| Punctuation | Typographic apostrophes and one-character ellipsis; no exclamation marks | “You're signed in.” |

**Voice rules**
- Address the user as “you”. Use active voice and present tense.
- Use “sign in”, “sign up”, and “sign out” consistently. Do not mix with “log in” or “register”.
- Do not expose provider error messages or status codes in primary copy.
- Do not say “Oops”, “Whoops”, “Something went wrong”, or “Invalid input” without a recovery step.
- Do not use “Please wait...” as a loading label; use the action in progress.
- Do not use all caps for emphasis. Use weight or a callout instead.
- Keep one idea per sentence. Prefer short, concrete nouns and verbs.

---

## 10. Do and don't

| Do | Don't |
|---|---|
| Use one primary button per view | Place multiple orange buttons side by side |
| Use sentence case everywhere | Title Case every heading and button |
| Keep labels visible above inputs | Use placeholders as labels |
| Say what failed and how to fix it | Show “Something went wrong” or raw provider text |
| Preserve input after an error | Clear the form on validation failure |
| Use a 2px focus ring with offset | Remove outlines or rely on a 2.6:1 ring |
| Give every control a 44px touch target | Ship 32px icon-only tap targets |
| Keep square corners and 1px rules | Mix pills, 12px radii, and card shadows |
| Use mono for figures, not paragraphs | Set body copy in JetBrains Mono |
| Confirm saves inline and specifically | Toast every save or say “Success!” |
| Use a clear empty state with one action | Use a decorative illustration with no next step |
| Show a spinner and keep the action label | Swap the label to “Please wait...” |

---

## 11. Open decisions

| # | Conflict in the current auth page | Chosen rule for now |
|---|---|---|
| 1 | Body is globally JetBrains Mono; Geist Sans is loaded but unused; card titles use Geist Mono. | Geist Sans for UI/body, Geist Mono for headings, JetBrains Mono for numeric/data only. Confirm the heading face before building more pages. |
| 2 | `--radius: 0` (square) but the theme toggle is `rounded-full` with `shadow-sm`; active tabs also use `shadow-sm`. | Square corners are the system default. Shadows are reserved for floating layers; `radius-full` only for circular affordances. |
| 3 | Focus uses `--ring` `#9f9fa9` at 50% opacity, 3px: 2.62:1 in light mode. | Use a 2px full-opacity `--focus` outline with 2px offset. Replace the focus token before shipping. |
| 4 | Auth inputs and buttons are 32px tall, below the 44px touch target. | 32px is the dense desktop default; form-first flows use 40px; all coarse-pointer targets expand to 44px. |
| 5 | Dark tokens exist, but the theme provider/toggle are not mounted on the auth screen; it renders light-only. A separate unmerged design note also proposes a dark `#FF4D24` direction. | Keep the auth-derived `#bb4d00` tokens and support both themes with system default. Confirm brand direction and wire dark mode. |
| 6 | Validation is native and submit-only; server errors are form-level only, with raw provider messages and codes in parentheses. | Validate on blur, revalidate on input, show field errors plus a summary; hide codes from primary copy. |
| 7 | Success is muted helper text with no icon or success token. | Add `--success` and a check icon; announce with `role="status"`. Confirm the added color. |
| 8 | Loading swaps the button label to “Please wait...”, disables fields and GitHub, but leaves tabs enabled. | Keep the action label, add a spinner, and lock the entire form scope, including tabs and alternate submit paths. |
| 9 | “Github” appears in one place, “GitHub” in another; “Sign in with Github” competes with “Continue with GitHub”. | Use “GitHub” and “Continue with GitHub” for OAuth. Use “Sign in” consistently for the email path. |
| 10 | `--accent` is identical to `--primary`; it cannot act as a separate highlight surface. | Reserve accent for selection/emphasis; do not introduce a second brand hue without a decision. |
| 11 | The destructive button style is danger text on a 10% danger tint: 4.01:1 default, 3.31:1 on hover. | Use a solid danger fill with `--destructive-foreground`; keep danger text for errors on card/background. |
| 12 | The auth evidence has no link/text-primary use; `--primary` is only 2.81:1 as text on the dark canvas. | Add `--primary-text` for links, icons, and non-text markers; keep `--primary` for fills. Confirm the added token. |
| 13 | Modals, toasts, empty states, and navigation are not present in the auth evidence. | The rules above are derived from the same tokens and state model. Validate them against the first real dashboard, settings, and list pages. |
