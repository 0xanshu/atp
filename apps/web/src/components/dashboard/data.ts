import {
  dashboardGames,
  type DashboardGame,
  type DashboardMarket,
} from "../../lib/dashboard-data.ts";

export type AtpKpiIcon = "volume" | "markets" | "games" | "pulse";

export type AtpKpi = {
  id: string;
  label: string;
  value: string | number;
  delta: number;
  icon: AtpKpiIcon;
  spark: number[];
};

export type AtpRange = {
  id: string;
  label: string;
  caption: string;
};

export type AtpTrader = {
  handle: string;
  name: string;
  role: string;
  color: string;
  cash: number;
  winRate: number;
  profit: number;
  volume: number;
  trades: number;
};

export type AtpMarketStatus = {
  kind: "live" | "hot" | "settled";
};

export type AtpMarketItem = Omit<DashboardMarket, "closesInMinutes"> & {
  id: string;
  closesInMinutes: number;
  game: string;
  sport: "Football" | "Basketball" | "Baseball";
  status: AtpMarketStatus;
  participants: number;
  updatedAt: string;
  volumeTrend: number[];
  summary: string;
};

export type AtpDashboardData = {
  ranges: AtpRange[];
  traders: AtpTrader[];
  kpis: Record<string, AtpKpi[]>;
  games: DashboardGame[];
  markets: AtpMarketItem[];
};

const SPORT_MAP: Record<string, "Football" | "Basketball" | "Baseball"> = {
  "Arsenal vs Chelsea": "Football",
  "Lakers vs Celtics": "Basketball",
  "Yankees vs Red Sox": "Baseball",
};

export function buildAtpDashboardData(
  games: DashboardGame[] = dashboardGames,
): AtpDashboardData {
  const markets: AtpMarketItem[] = games.flatMap((g, gi) =>
    g.markets.map((m, mi) => {
      const id = `${gi}-${mi}-${m.name.toLowerCase().replace(/\s+/g, "-")}`;
      const sport = SPORT_MAP[g.game] ?? "Football";
      const statusKind: AtpMarketStatus["kind"] =
        m.totalPool >= 3000 ? "hot" : m.totalPool > 0 ? "live" : "settled";
      return {
        ...m,
        id,
        closesInMinutes: m.closesInMinutes ?? 90,
        game: g.game,
        sport,
        status: { kind: statusKind },
        participants: Math.max(12, Math.round(m.totalPool / 34)),
        updatedAt: mi === 0 ? "2m ago" : "9m ago",
        volumeTrend: [
          Math.round(m.totalPool * 0.42),
          Math.round(m.totalPool * 0.54),
          Math.round(m.totalPool * 0.61),
          Math.round(m.totalPool * 0.78),
          Math.round(m.totalPool * 0.89),
          m.totalPool,
        ],
        summary: `${g.game} — ${m.name}: ${m.outcomeA.label} (${m.outcomeA.percent}%) vs ${m.outcomeB.label} (${m.outcomeB.percent}%). Current pool sits at $${m.totalPool.toLocaleString("en-US")}.`,
      };
    }),
  );

  const totalPool = markets.reduce((sum, m) => sum + m.totalPool, 0);
  const activeMarkets = markets.filter((m) => m.totalPool > 0).length;
  const openGames = games.length;
  const avgPool = markets.length ? Math.round(totalPool / markets.length) : 0;

  const traders: AtpTrader[] = [
    {
      handle: "kaizen",
      name: "Kaizen Desk",
      role: "Market Maker",
      color: "var(--ad-c1)",
      cash: 24650,
      winRate: 68,
      profit: 4820,
      volume: 18400,
      trades: 142,
    },
    {
      handle: "nova",
      name: "Nova Quant",
      role: "Sports Arb",
      color: "var(--ad-c2)",
      cash: 18420,
      winRate: 64,
      profit: 3290,
      volume: 14120,
      trades: 118,
    },
    {
      handle: "vex",
      name: "Vex Capital",
      role: "Liquidity",
      color: "var(--ad-c3)",
      cash: 14190,
      winRate: 59,
      profit: 2140,
      volume: 11850,
      trades: 96,
    },
    {
      handle: "orion",
      name: "Orion Labs",
      role: "Signal Bot",
      color: "var(--ad-c4)",
      cash: 9840,
      winRate: 55,
      profit: 1490,
      volume: 8940,
      trades: 74,
    },
  ];

  return {
    ranges: [
      {
        id: "day",
        label: "24h",
        caption: "Live pool volume over the last 24 hours.",
      },
      {
        id: "week",
        label: "7d",
        caption: "Open games and market pools across the last 7 days.",
      },
      {
        id: "month",
        label: "30d",
        caption: "Monthly liquidity and pool growth across ATP.",
      },
    ],
    traders,
    kpis: {
      day: [
        {
          id: "pool",
          label: "Total pool",
          value: `$${totalPool.toLocaleString("en-US")}`,
          delta: 14,
          icon: "volume",
          spark: [8200, 9100, 9800, 10900, 11800, 12400, totalPool],
        },
        {
          id: "markets",
          label: "Active markets",
          value: activeMarkets,
          delta: 11,
          icon: "markets",
          spark: [4, 4, 5, 5, 5, 6, activeMarkets],
        },
        {
          id: "games",
          label: "Open games",
          value: openGames,
          delta: 8,
          icon: "games",
          spark: [2, 2, 2, 3, 3, 3, openGames],
        },
        {
          id: "avg",
          label: "Avg pool",
          value: `$${avgPool.toLocaleString("en-US")}`,
          delta: 6,
          icon: "pulse",
          spark: [1520, 1690, 1740, 1890, 1980, 2050, avgPool],
        },
      ],
      week: [
        {
          id: "pool",
          label: "Total pool",
          value: `$${totalPool.toLocaleString("en-US")}`,
          delta: 22,
          icon: "volume",
          spark: [6400, 7200, 8600, 9400, 10800, 11900, totalPool],
        },
        {
          id: "markets",
          label: "Active markets",
          value: activeMarkets,
          delta: 20,
          icon: "markets",
          spark: [3, 4, 4, 5, 5, 6, activeMarkets],
        },
        {
          id: "games",
          label: "Open games",
          value: openGames,
          delta: 15,
          icon: "games",
          spark: [1, 2, 2, 2, 3, 3, openGames],
        },
        {
          id: "avg",
          label: "Avg pool",
          value: `$${avgPool.toLocaleString("en-US")}`,
          delta: 12,
          icon: "pulse",
          spark: [1280, 1450, 1610, 1780, 1920, 2040, avgPool],
        },
      ],
      month: [
        {
          id: "pool",
          label: "Total pool",
          value: `$${(totalPool * 3).toLocaleString("en-US")}`,
          delta: 34,
          icon: "volume",
          spark: [18200, 21400, 24900, 28100, 32400, 35800, totalPool * 3],
        },
        {
          id: "markets",
          label: "Active markets",
          value: activeMarkets * 4,
          delta: 28,
          icon: "markets",
          spark: [12, 14, 16, 18, 20, 22, activeMarkets * 4],
        },
        {
          id: "games",
          label: "Open games",
          value: openGames * 4,
          delta: 18,
          icon: "games",
          spark: [6, 7, 8, 9, 10, 11, openGames * 4],
        },
        {
          id: "avg",
          label: "Avg pool",
          value: `$${Math.round(avgPool * 1.25).toLocaleString("en-US")}`,
          delta: 9,
          icon: "pulse",
          spark: [
            1800,
            1950,
            2100,
            2260,
            2410,
            2580,
            Math.round(avgPool * 1.25),
          ],
        },
      ],
    },
    games,
    markets,
  };
}

export const atpDashboardDemoData = buildAtpDashboardData(dashboardGames);
