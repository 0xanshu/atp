# ATP Dashboard Design

## Direction

Create a dark, data-dense trading dashboard inspired by the supplied reference: black canvas, rounded charcoal cards, fine borders, warm orange and yellow chart accents, and compact portfolio signals. Keep the visual language focused and calm; reserve saturated colors for data and state rather than decoration.

## UI foundation

- Use the repository's existing shadcn preset: `base-nova`, Zinc base color, CSS variables, and existing aliases from `apps/web/components.json`.
- Build surfaces and controls from shadcn/ui components only. Compose them for page-specific layouts; do not introduce another component library or hand-roll interactive primitives.
- Existing shadcn components include `Card`, `Button`, `Input`, `Tabs`, `Label`, and `Separator`. Add other components through the shadcn CLI when needed rather than implementing replacements.
- Use the project's Geist family for interface text and JetBrains Mono for prices, percentages, and compact numeric labels. Use existing Tabler icons inside shadcn controls where helpful.

## Theme tokens

Map the visual direction to the shadcn semantic CSS variables; keep component styles tied to semantic tokens rather than hard-coded colors.

| Token | Direction |
| --- | --- |
| `background` | Near-black page canvas, approximately `#090909` |
| `foreground` | Soft white, approximately `#F4F4F5` |
| `card` / `popover` | Raised charcoal surfaces, approximately `#141414` |
| `muted` / `secondary` | Deep neutral panels, approximately `#1D1D1D` |
| `muted-foreground` | Cool gray supporting text, approximately `#A1A1AA` |
| `border` / `input` | Low-contrast charcoal border, approximately `#303030` |
| `primary` | Signal orange, approximately `#FF4D24` |
| `accent` | Market yellow, approximately `#F5D21F` |
| Positive data | Restrained green, approximately `#45C98A` |
| Negative data | Signal orange-red, approximately `#FF4D24` |

Use rounded card corners around 20–24px, controls around 10–12px, and pill shapes only for compact status badges. Keep borders subtle and shadows minimal. Maintain clear focus rings using the shadcn `ring` token.

## Page composition

- Use a responsive 12-column dashboard grid on desktop, with generous gutters and a consistent card gap.
- Keep the page shell near-black. Arrange cards in a bento-style layout with varied widths and aligned edges.
- Make the primary performance card the largest visual surface. Pair its trend chart with a portfolio-health card and compact risk indicators.
- Include a daily-performance card with a calendar heatmap, a market summary, and a positions or activity section.
- On narrow screens, collapse to a single column; keep the most important balance, daily change, and primary action near the top.

## Component map

| Purpose | shadcn/ui composition |
| --- | --- |
| Portfolio metric and performance panels | `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Badge` |
| Market and time-range selection | `Tabs`, `Select` |
| Search and filters | `Input`, `Label`, `Button` |
| Primary and secondary actions | `Button` variants such as `default`, `secondary`, `outline`, and `ghost` |
| Performance and allocation charts | shadcn chart composition (`ChartContainer`, `ChartTooltip`, and `ChartLegend`) |
| Risk and diversification indicators | `Progress`, `Badge`, and `Card` |
| Daily heatmap cells | `Button` variants with accessible labels and consistent selected/disabled states |
| Positions and activity | `Table` components inside `Card` |
| Overflow actions | `DropdownMenu` components |

Use shadcn-generated chart components for chart UI; do not create a separate chart widget library. If a component in this map is not yet present, add it with the shadcn CLI as part of a future implementation task.

## Data visualization

- Use orange for the primary portfolio series and yellow for a benchmark or selected period.
- Use green only for positive movement and orange-red for negative movement; always pair color with a signed value or label.
- Keep axes and grid lines subdued. Use concise tooltips with a clear date, value, and comparison.
- Heatmap intensity should communicate magnitude with a small number of consistent steps, while text remains legible in every cell.
- Prefer short, tabular numeric labels for balances, prices, and percentages.

## Interaction and accessibility

- Make every control a shadcn component with keyboard support, visible focus, and appropriate disabled/loading states.
- Give chart summaries and heatmap cells accessible labels; do not use color as the only way to convey performance.
- Maintain readable contrast for muted text and borders against dark cards.
- Use subtle hover transitions only; respect reduced-motion preferences and avoid animated chart effects that distract from data.
