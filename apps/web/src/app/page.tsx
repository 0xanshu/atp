import { redirect } from "next/navigation";

import { getSession } from "~/server/better-auth/server";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  const query = await searchParams;
  const authError = typeof query.error === "string" ? query.error : undefined;
  redirect(
    authError ? `/sign-in?error=${encodeURIComponent(authError)}` : "/sign-in",
  );
}
