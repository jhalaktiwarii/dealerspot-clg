import { NextResponse } from "next/server";

const USERNAME = "7383136785";
const PASSWORD = "Jhalak@06";

export async function POST(request: Request) {
  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (body.username === USERNAME && body.password === PASSWORD) {
    const res = NextResponse.json({ ok: true });
    res.cookies.set("dealerspot_auth", "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    res.cookies.set("dealerspot_backend", "", {
      httpOnly: true,
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  return NextResponse.json({ ok: false, error: "Invalid credentials" }, { status: 401 });
}
