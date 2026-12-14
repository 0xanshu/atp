import type { Metadata } from "next";

import { OverviewView } from "./overview-view";

export const metadata: Metadata = {
  title: "ATP | Dashboard",
  description: "Open games and market pools on ATP.",
};

export default function DashboardPage() {
  return <OverviewView />;
}
