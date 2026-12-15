import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildAtpDashboardData } from "./data.ts";

void describe("buildAtpDashboardData", () => {
  void it("computes market statuses, totals, and KPIs", () => {
    const data = buildAtpDashboardData([
      {
        game: "Arsenal vs Chelsea",
        markets: [
          {
            name: "Market 1",
            outcomeA: { label: "Arsenal", percent: 40 },
            outcomeB: { label: "Chelsea", percent: 60 },
            totalPool: 3500,
          },
          {
            name: "Market 2",
            outcomeA: { label: "Over", percent: 50 },
            outcomeB: { label: "Under", percent: 50 },
            totalPool: 0,
          },
        ],
      },
    ]);

    assert.equal(data.markets.length, 2);
    assert.equal(data.markets[0]?.sport, "Football");
    assert.equal(data.markets[0]?.status.kind, "hot");
    assert.equal(data.markets[1]?.status.kind, "settled");
    assert.equal(data.kpis.day?.[0]?.value, "$3,500");
    assert.equal(data.kpis.day?.[1]?.value, 1);
    assert.equal(data.kpis.day?.[2]?.value, 1);
  });

  void it("handles empty game lists without dividing by zero", () => {
    const data = buildAtpDashboardData([]);

    assert.equal(data.markets.length, 0);
    assert.equal(data.kpis.day?.[0]?.value, "$0");
    assert.equal(data.kpis.day?.[3]?.value, "$0");
  });
});
