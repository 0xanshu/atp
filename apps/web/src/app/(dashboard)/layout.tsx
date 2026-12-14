import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { Dashboard } from "~/components/block/dashboard";
import { atpDashboardDemoData } from "~/components/dashboard/data";
import { createAvatarCode, renderAvatar } from "~/lib/avatar";
import { getSession } from "~/server/better-auth/server";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const user = {
    name: session.user.name ?? session.user.email ?? "Trader",
    email: session.user.email ?? "",
    avatarSvg: renderAvatar(createAvatarCode(session.user.id)),
  };

  return (
    <div className="h-dvh">
      <Dashboard data={atpDashboardDemoData} user={user}>
        {children}
      </Dashboard>
    </div>
  );
}
