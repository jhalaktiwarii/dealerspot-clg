"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardHeader } from "./DashboardHeader";

type Backend = "nosql" | "java";

type Props = {
  children: ReactNode;
  headerSubtitle: string;
  activeBackend: Backend;
};

export function DashboardShell({ children, headerSubtitle, activeBackend }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    const onResize = () => {
      const d = window.innerWidth >= 1024;
      setIsDesktop(d);
      if (d) setSidebarOpen(true);
    };
    window.addEventListener("resize", onResize);
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, []);

  async function onLogout() {
    await fetch("/api/logout", { method: "POST", credentials: "include" });
    window.location.href = "/login";
  }

  /** Full navigation so Set-Cookie from the API is always applied before the next page. */
  async function applyBackendAndGoInventory(backend: Backend) {
    if (switching) return;
    if (backend === activeBackend) return;
    setSwitching(true);
    try {
      const res = await fetch("/api/select-backend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ backend }),
      });
      if (!res.ok) return;
      window.location.href = "/inventory";
    } finally {
      setSwitching(false);
    }
  }

  async function onOpenChooser() {
    await fetch("/api/forget-backend", { method: "POST", credentials: "include" });
    window.location.href = "/choose";
  }

  return (
    <div className="ds-app-shell flex h-screen overflow-hidden bg-zinc-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_100%_80%_at_50%_-30%,rgba(24,24,27,0.04),transparent)]" />
      <DashboardSidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        isDesktop={isDesktop}
        activeBackend={activeBackend}
        switching={switching}
        onSwitchBackend={applyBackendAndGoInventory}
        onOpenChooser={onOpenChooser}
        onLogout={onLogout}
      />
      {!isDesktop && sidebarOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-10 bg-slate-900/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <div className="relative z-[1] flex min-w-0 flex-1 flex-col overflow-hidden">
        <DashboardHeader
          subtitle={headerSubtitle}
          activeBackend={activeBackend}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          isDesktop={isDesktop}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
