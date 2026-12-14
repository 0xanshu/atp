import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getSession } from "~/server/better-auth/server";
import { AuthScreen } from "./auth-screen";

export const metadata: Metadata = {
  title: "ATP | Sign in",
  description: "Sign in or create an account on ATP Markets.",
};

export default async function SignInPage({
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
  return <AuthScreen authError={authError} />;
}
