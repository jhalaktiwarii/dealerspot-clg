import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function upstreamBase(): { java: string; nosql: string } {
  const java = (
    process.env.JAVA_API_URL ||
    process.env.NEXT_PUBLIC_JAVA_API ||
    "http://127.0.0.1:8080"
  ).replace(/\/$/, "");
  const nosql = (
    process.env.NOSQL_API_URL ||
    process.env.NEXT_PUBLIC_NOSQL_API ||
    "http://127.0.0.1:3001"
  ).replace(/\/$/, "");
  return { java, nosql };
}

async function proxy(req: NextRequest, pathParts: string[]) {
  const jar = await cookies();
  if (jar.get("dealerspot_auth")?.value !== "1") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const mode = jar.get("dealerspot_backend")?.value;
  if (mode !== "java" && mode !== "nosql") {
    return NextResponse.json({ error: "No backend mode selected" }, { status: 400 });
  }

  const { java, nosql } = upstreamBase();
  const upstream = mode === "java" ? java : nosql;
  const tail = pathParts.length ? "/" + pathParts.join("/") : "";
  const targetUrl = `${upstream}${tail}${req.nextUrl.search}`;

  const method = req.method;
  const headers = new Headers();
  const accept = req.headers.get("accept");
  if (accept) headers.set("accept", accept);

  const init: RequestInit = {
    method,
    headers,
    cache: "no-store",
  };

  // Only POST/PUT/PATCH may carry a body. Forwarding an empty body on DELETE breaks Node's fetch
  // (undici) toward Express and surfaced as 502 Bad Gateway even though the API is up.
  if (method === "POST" || method === "PUT" || method === "PATCH") {
    const ct = req.headers.get("content-type");
    if (ct) headers.set("content-type", ct);
    init.body = await req.arrayBuffer();
  }

  try {
    const res = await fetch(targetUrl, init);
    const status = res.status;
    // 204/304 must not have a body — NextResponse rejects `new NextResponse(buf, { status: 204 })`.
    if (status === 204 || status === 304) {
      return new NextResponse(null, { status });
    }
    const buf = await res.arrayBuffer();
    const out = new NextResponse(buf, { status });
    const rct = res.headers.get("content-type");
    if (rct) out.headers.set("content-type", rct);
    return out;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Network error";
    return NextResponse.json(
      {
        error: "BACKEND_UNREACHABLE",
        message: msg,
        hint:
          mode === "java"
            ? `Start Spring Boot on ${java} (e.g. mvn spring-boot:run from backend-java).`
            : `Start the Node API on ${nosql} (e.g. npm run dev from backend-nosql).`,
      },
      { status: 502 }
    );
  }
}

type RouteCtx = { params: Promise<{ path?: string[] }> };

export async function GET(req: NextRequest, ctx: RouteCtx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function POST(req: NextRequest, ctx: RouteCtx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function PUT(req: NextRequest, ctx: RouteCtx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function DELETE(req: NextRequest, ctx: RouteCtx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function PATCH(req: NextRequest, ctx: RouteCtx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}
