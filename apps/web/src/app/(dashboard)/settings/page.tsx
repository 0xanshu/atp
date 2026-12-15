import type { Metadata } from "next";

import { SettingsView } from "./settings-view";

export const metadata: Metadata = {
  title: "ATP | Settings",
  description: "Appearance and account preferences.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
