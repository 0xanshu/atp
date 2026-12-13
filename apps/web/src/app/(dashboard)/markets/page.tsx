import type { Metadata } from "next";

import { MarketsView } from "./markets-view";

export const metadata: Metadata = {
  title: "ATP | Markets",
  description: "All open games and market pools on ATP.",
};

export default function MarketsPage() {
  return <MarketsView />;
}
