export type DashboardMarket = {
  name: string;
  outcomeA: { label: string; percent: number };
  outcomeB: { label: string; percent: number };
  totalPool: number;
};

export type DashboardGame = {
  game: string;
  markets: DashboardMarket[];
};

// Placeholder data shaped for a future API swap.
export const dashboardGames: DashboardGame[] = [
  {
    game: "Arsenal vs Chelsea",
    markets: [
      {
        name: "Market 1",
        outcomeA: { label: "Arsenal", percent: 9 },
        outcomeB: { label: "Chelsea", percent: 91 },
        totalPool: 1013,
      },
      {
        name: "Market 2",
        outcomeA: { label: "Over 2.5 goals", percent: 48 },
        outcomeB: { label: "Under 2.5 goals", percent: 52 },
        totalPool: 2001,
      },
    ],
  },
  {
    game: "Lakers vs Celtics",
    markets: [
      {
        name: "Market 1",
        outcomeA: { label: "Lakers", percent: 63 },
        outcomeB: { label: "Celtics", percent: 37 },
        totalPool: 4820,
      },
      {
        name: "Market 2",
        outcomeA: { label: "Over 210 points", percent: 55 },
        outcomeB: { label: "Under 210 points", percent: 45 },
        totalPool: 1290,
      },
    ],
  },
  {
    game: "Yankees vs Red Sox",
    markets: [
      {
        name: "Market 1",
        outcomeA: { label: "Yankees", percent: 41 },
        outcomeB: { label: "Red Sox", percent: 59 },
        totalPool: 764,
      },
      {
        name: "Market 2",
        outcomeA: { label: "Over 8.5 runs", percent: 72 },
        outcomeB: { label: "Under 8.5 runs", percent: 28 },
        totalPool: 3120,
      },
    ],
  },
];
