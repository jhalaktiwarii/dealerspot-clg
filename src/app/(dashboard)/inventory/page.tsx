import { cookies } from "next/headers";
import { CarInventoryPanel } from "@/components/CarInventoryPanel";

const { java, nosql } = (() => {
  const j = (
    process.env.JAVA_API_URL ||
    process.env.NEXT_PUBLIC_JAVA_API ||
    "http://127.0.0.1:8080"
  ).replace(/\/$/, "");
  const n = (
    process.env.NOSQL_API_URL ||
    process.env.NEXT_PUBLIC_NOSQL_API ||
    "http://127.0.0.1:3001"
  ).replace(/\/$/, "");
  return { java: j, nosql: n };
})();

/** Browser calls same-origin proxy — avoids CORS / “Failed to fetch” to :8080 or :3001 */
const PROXY_BASE = "/api/dealer-api";

export default async function InventoryPage() {
  const cookieStore = await cookies();
  const backend = cookieStore.get("dealerspot_backend")?.value;

  const title = backend === "java" ? "Java — Spring Boot" : "NoSQL — Express";
  const upstream = backend === "java" ? java : nosql;
  const subtitle =
    backend === "java"
      ? `Upstream ${upstream} · routed via Next.js proxy`
      : `Upstream ${upstream} · routed via Next.js proxy`;
  const accentClass = backend === "java" ? "text-sky-800" : "text-emerald-800";
  const persistenceNote =
    backend === "java"
      ? `H2 is in-memory in the JVM. Ensure the API is running at ${java}.`
      : `Default STORAGE=memory in backend-nosql. API should listen on ${nosql}.`;

  return (
    <div className="mx-auto max-w-6xl">
      <CarInventoryPanel
        apiBase={PROXY_BASE}
        title={title}
        subtitle={subtitle}
        accentClass={accentClass}
        persistenceNote={persistenceNote}
      />
    </div>
  );
}
