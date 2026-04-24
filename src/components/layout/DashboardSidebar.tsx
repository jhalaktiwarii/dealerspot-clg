"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiLayers, FiLogOut } from "react-icons/fi";
import { IoCarSport } from "react-icons/io5";
import { SiMongodb } from "react-icons/si";
import { DiJava } from "react-icons/di";
import { DEALERSPOT_LOGO_PATH } from "@/constants/branding";

type Backend = "nosql" | "java";

type Props = {
  open: boolean;
  setOpen: (v: boolean) => void;
  isDesktop: boolean;
  activeBackend: Backend;
  switching: boolean;
  onSwitchBackend: (b: Backend) => void;
  onOpenChooser: () => void;
  onLogout: () => void;
};

function NavItem({
  href,
  Icon,
  title,
  active,
  open,
  onNavigate,
}: {
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
  title: string;
  active: boolean;
  open: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link href={href} className="block w-full" onClick={onNavigate}>
      <motion.span
        layout
        className={`relative flex h-11 w-full items-center rounded-xl transition-all ${
          active
            ? "bg-emerald-500/15 text-emerald-300 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.35)]"
            : "text-slate-400 hover:bg-white/5 hover:text-white"
        } ${!open ? "justify-center px-0" : "px-2"}`}
      >
        <span className={`grid size-10 shrink-0 place-content-center text-lg`}>
          <Icon />
        </span>
        {open && (
          <motion.span
            layout
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className="truncate text-sm font-medium"
          >
            {title}
          </motion.span>
        )}
      </motion.span>
    </Link>
  );
}

export function DashboardSidebar({
  open,
  setOpen,
  isDesktop,
  activeBackend,
  switching,
  onSwitchBackend,
  onOpenChooser,
  onLogout,
}: Props) {
  const pathname = usePathname();

  const handleMouseEnter = () => isDesktop && setOpen(true);
  const handleMouseLeave = () => isDesktop && setOpen(false);

  const mobileHidden = !isDesktop && !open;

  return (
    <motion.aside
      layout
      className={`fixed top-0 left-0 z-30 flex h-full shrink-0 flex-col border-r border-white/10 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 shadow-2xl shadow-emerald-950/20 transition-[transform,width] duration-300 ease-out lg:translate-x-0 ${
        mobileHidden ? "-translate-x-full" : "translate-x-0"
      } ${open ? "w-[260px]" : "w-[72px]"} ${isDesktop ? "lg:relative" : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className={`border-b border-white/10 ${!open ? "px-2 py-3" : "px-3 py-3"}`}>
        <div className={`flex items-center gap-2 ${!open ? "justify-center" : ""}`}>
          <img
            src={DEALERSPOT_LOGO_PATH}
            alt=""
            title="DealerSpot"
            className="h-9 w-auto shrink-0 object-contain brightness-0 invert"
          />
          {open ? (
            <span className="truncate text-sm font-bold tracking-tight text-white">DealerSpot</span>
          ) : null}
        </div>
      </div>

      {/* Mode switcher — always visible (icon-only when collapsed) */}
      <div className={`border-b border-white/10 p-2 ${!open ? "px-1.5" : ""}`}>
        <p
          className={`mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500 ${!open ? "sr-only" : "px-1"}`}
        >
          Data mode
        </p>
        <div className={`flex gap-1.5 rounded-xl bg-black/25 p-1 ${!open ? "flex-col" : ""}`}>
          <button
            type="button"
            title="NoSQL API (Express)"
            disabled={switching}
            onClick={() => onSwitchBackend("nosql")}
            className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all disabled:opacity-50 ${
              activeBackend === "nosql"
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-900/40"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            } ${!open ? "px-0" : "px-2"}`}
          >
            <SiMongodb className="size-4 shrink-0" />
            {open && <span className="truncate">NoSQL</span>}
          </button>
          <button
            type="button"
            title="Java API (Spring Boot)"
            disabled={switching}
            onClick={() => onSwitchBackend("java")}
            className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all disabled:opacity-50 ${
              activeBackend === "java"
                ? "bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-lg shadow-sky-900/40"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            } ${!open ? "px-0" : "px-2"}`}
          >
            <DiJava className="size-5 shrink-0" />
            {open && <span className="truncate">Java</span>}
          </button>
        </div>
        {switching && open ? (
          <p className="mt-2 px-1 text-[10px] text-emerald-300/80">Switching engine…</p>
        ) : null}
      </div>

      <div className={`custom-scrollbar flex-1 overflow-y-auto ${!open ? "px-1.5 py-2" : "p-2"}`}>
        <NavItem
          href="/inventory"
          Icon={IoCarSport}
          title="Inventory"
          active={pathname.startsWith("/inventory")}
          open={open}
          onNavigate={() => !isDesktop && setOpen(false)}
        />
      </div>

      <div className="space-y-2 border-t border-white/10 p-2">
        <button
          type="button"
          title="Open showcase picker"
          onClick={() => {
            onOpenChooser();
            if (!isDesktop) setOpen(false);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <FiLayers className="size-4 shrink-0 text-violet-400" />
          {open && <span>Stack showcase</span>}
        </button>
        <button
          type="button"
          title="Sign out"
          onClick={() => {
            onLogout();
            if (!isDesktop) setOpen(false);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/10 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
        >
          <FiLogOut className="size-4" />
          {open && <span>Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
}
