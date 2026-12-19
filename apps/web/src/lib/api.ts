import { env } from "~/env";

export const apiUrl = (path: string) =>
  `${env.NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, "")}${path}`;