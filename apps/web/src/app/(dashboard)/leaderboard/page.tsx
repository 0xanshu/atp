import type { Metadata } from "next";

import { LeaderboardView } from "./leaderboard-view";

export const metadata: Metadata = {
  title: "ATP | Leaderboard",
  description: "Top desks and traders ranked by settled pool volume and win rate.",
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
