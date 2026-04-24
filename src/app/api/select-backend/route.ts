import { NextResponse } from "next/server";

const VALID = new Set(["nosql", "java"]);

export async function POST(request: Request) {
  let body: { backend?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const backend = body.backend;
  if (!backend || !VALID.has(backend)) {
    return NextResponse.json({ ok: false, error: "Invalid backend" }, { status: 400 });
  }

  const res = NextResponse.json({ ok: true, backend });
  res.cookies.set("dealerspot_backend", backend, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
