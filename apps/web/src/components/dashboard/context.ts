"use client";

import { createContext, useContext } from "react";
import type { AtpDashboardData } from "./data";

export type DashboardPage =
  | "overview"
  | "markets"
  | "leaderboard"
  | "api-keys"
  | "settings";

export type DashboardAccent = "blue" | "violet" | "teal" | "amber";

export const ACCENTS: Record<
  DashboardAccent,
  { label: string; ui: string }
> = {
  blue: { label: "Blue", ui: "#4c9bff" },
  violet: { label: "Violet", ui: "#9d8df5" },
  teal: { label: "Teal", ui: "#2fd0b5" },
  amber: { label: "Amber", ui: "#f2b54a" },
};

export type DashboardUser = {
  name: string;
  email: string;
  avatarSvg: string;
};

type DashboardState = {
  data: AtpDashboardData;
  user: DashboardUser;
  uid: string;
  selectedId: string;
  openMarket: (marketId: string) => void;
  accent: DashboardAccent;
  setAccent: (accent: DashboardAccent) => void;
};

export const DashboardContext = createContext<DashboardState | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used inside <Dashboard>");
  }
  return ctx;
}
