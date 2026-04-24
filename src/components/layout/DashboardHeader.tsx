"use client";

import { FiMenu } from "react-icons/fi";
import { SiMongodb } from "react-icons/si";
import { DiJava } from "react-icons/di";

type Backend = "nosql" | "java";

type Props = {
  subtitle: string;
  activeBackend: Backend;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  isDesktop: boolean;
};

export function DashboardHeader({
  subtitle,
  activeBackend,
  sidebarOpen,
  setSidebarOpen,
  isDesktop,
}: Props) {
  const isJava = activeBackend === "java";

  return (
    <header className="relative border-b border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-xl sm:px-6 sm:py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {!isDesktop && (
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700 lg:hidden"
            >
              <FiMenu className="h-5 w-5" />
            </button>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Inventory</h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                  isJava
                    ? "bg-sky-100 text-sky-800 ring-1 ring-sky-200/80"
                    : "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/80"
                }`}
              >
                {isJava ? <DiJava className="size-3.5" /> : <SiMongodb className="size-3.5" />}
                {isJava ? "Java" : "NoSQL"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
