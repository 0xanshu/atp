import type { Metadata } from "next";

import { ApiKeyView } from "./api-key-view";

export const metadata: Metadata = {
  title: "ATP | API Key",
  description: "Create an API key for your trading bot and verify connectivity.",
};

export default function ApiKeyPage() {
  return <ApiKeyView />;
}
