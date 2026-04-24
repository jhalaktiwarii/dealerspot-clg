import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SyncBackendCookie } from "@/components/SyncBackendCookie";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const raw = cookieStore.get("dealerspot_backend")?.value;
  const activeBackend = raw === "java" ? "java" : "nosql";

  const subtitle =
    activeBackend === "java"
      ? "Spring Boot · JPA · H2 in-memory"
      : "Express · in-memory or MongoDB";

  return (
    <>
      <SyncBackendCookie backend={activeBackend} />
      <DashboardShell headerSubtitle={subtitle} activeBackend={activeBackend}>
        {children}
      </DashboardShell>
    </>
  );
}
