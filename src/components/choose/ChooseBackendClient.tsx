"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { FiArrowRight, FiCheck, FiDatabase, FiHardDrive, FiLayers, FiServer } from "react-icons/fi";
import { SiMongodb } from "react-icons/si";
import { DiJava } from "react-icons/di";
import { DEALERSPOT_LOGO_PATH } from "@/constants/branding";

function StackCta({
  label,
  loading,
  busy,
  onClick,
  variant,
}: {
  label: string;
  loading: boolean;
  busy: boolean;
  onClick: () => void;
  variant: "emerald" | "sky";
}) {
  const base =
    variant === "emerald"
      ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 shadow-emerald-500/25 hover:shadow-emerald-500/40"
      : "bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 shadow-sky-500/25 hover:shadow-sky-500/40";

  return (
    <button
      type="button"
      disabled={busy}
      onClick={onClick}
      className={`group/btn flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-300 disabled:opacity-50 sm:w-auto ${base}`}
    >
      {loading ? (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden>
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        <FiArrowRight className="transition group-hover/btn:translate-x-0.5" aria-hidden />
      )}
      {label}
    </button>
  );
}

export function ChooseBackendClient() {
  const [loading, setLoading] = useState<null | "nosql" | "java">(null);
  const [error, setError] = useState<string | null>(null);

  async function select(backend: "nosql" | "java") {
    setError(null);
    setLoading(backend);
    try {
      const res = await fetch("/api/select-backend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ backend }),
      });
      if (!res.ok) {
        setError("Could not save your choice. Try again.");
        return;
      }
      window.location.href = "/inventory";
    } catch {
      setError("Network error.");
    } finally {
      setLoading(null);
    }
  }

  const busy = loading !== null;

  const cardMotion = {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,#022c22_0%,#0f172a_45%,#1e1b4b_100%)]" />
      <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-emerald-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-[380px] w-[380px] rounded-full bg-indigo-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.03%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-14 sm:px-8">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-14 flex flex-col items-center text-center"
        >
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur-md">
            <img src={DEALERSPOT_LOGO_PATH} alt="DealerSpot" className="h-14 w-auto object-contain brightness-0 invert" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-400/90">DealerSpot New</p>
          <h1 className="mt-4 max-w-3xl bg-gradient-to-br from-white via-white to-slate-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
            Pick your engine
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
            Same beautiful inventory app — two ways to power it. After you enter, use the{" "}
            <strong className="text-slate-200">sidebar toggles</strong> to switch instantly, or open this showcase again
            with <strong className="text-slate-200">Stack showcase</strong>.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300">
              <FiServer className="text-emerald-400" />
              Next.js · localhost:3000
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300">
              <FiHardDrive className="text-amber-400" />
              Local · ephemeral data
            </span>
          </div>
        </motion.header>

        <div className="grid flex-1 gap-8 lg:grid-cols-2 lg:gap-10">
          <motion.article
            {...cardMotion}
            transition={{ ...cardMotion.transition, delay: 0.05 }}
            className="relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.07] p-8 shadow-2xl backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-br before:from-emerald-500/10 before:to-transparent before:opacity-100"
          >
            <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400/30 to-teal-600/20 text-emerald-300 ring-1 ring-emerald-400/30">
              <SiMongodb className="h-9 w-9" aria-hidden />
            </div>
            <h2 className="relative flex items-center gap-2 text-2xl font-bold text-white">
              <FiDatabase className="text-emerald-400" aria-hidden />
              NoSQL
            </h2>
            <p className="relative mt-1 text-sm font-medium text-emerald-200/70">Express · Mongoose · optional MongoDB</p>
            <p className="relative mt-4 flex-1 text-sm leading-relaxed text-slate-400">
              Document-style records, ideal for flexible vehicle JSON. Defaults to a <strong className="text-slate-200">fast in-memory</strong> store — zero install. Flip to MongoDB when you want persistence.
            </p>
            <ul className="relative mt-6 space-y-2.5 text-sm text-slate-400">
              {["REST CRUD on port 3001", "/api/health shows memory vs mongo", "CORS ready for this UI"].map((line) => (
                <li key={line} className="flex gap-2.5">
                  <FiCheck className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
            <div className="relative mt-8 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-slate-500">Best for schema-light agility</span>
              <StackCta
                variant="emerald"
                label="Run on NoSQL"
                loading={loading === "nosql"}
                busy={busy}
                onClick={() => select("nosql")}
              />
            </div>
          </motion.article>

          <motion.article
            {...cardMotion}
            transition={{ ...cardMotion.transition, delay: 0.12 }}
            className="relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.07] p-8 shadow-2xl backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-br before:from-sky-500/10 before:to-transparent"
          >
            <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400/30 to-indigo-600/20 text-sky-200 ring-1 ring-sky-400/30">
              <DiJava className="h-11 w-11" aria-hidden />
            </div>
            <h2 className="relative flex items-center gap-2 text-2xl font-bold text-white">
              <FiLayers className="text-sky-400" aria-hidden />
              Java
            </h2>
            <p className="relative mt-1 text-sm font-medium text-sky-200/70">Spring Boot 3 · JPA · H2</p>
            <p className="relative mt-4 flex-1 text-sm leading-relaxed text-slate-400">
              Typed entities and repositories. H2 runs <strong className="text-slate-200">in-memory</strong> inside the JVM — perfect for learning the stack without external DB setup.
            </p>
            <ul className="relative mt-6 space-y-2.5 text-sm text-slate-400">
              {["Same /api/cars contract", "Port 8080 · CORS enabled", "H2 console for curious devs"].map((line) => (
                <li key={line} className="flex gap-2.5">
                  <FiCheck className="mt-0.5 shrink-0 text-sky-400" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
            <div className="relative mt-8 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-slate-500">Best for JVM & SQL patterns</span>
              <StackCta
                variant="sky"
                label="Run on Java"
                loading={loading === "java"}
                busy={busy}
                onClick={() => select("java")}
              />
            </div>
          </motion.article>
        </div>

        {error ? (
          <p className="mt-10 text-center text-sm font-medium text-red-300" role="alert">
            {error}
          </p>
        ) : null}

        <footer className="mt-auto pt-16 text-center">
          <p className="text-xs text-slate-600">
            Session stays in your browser. Vehicle rows never leave your machine unless you wire a remote database.
          </p>
        </footer>
      </div>
    </div>
  );
}
