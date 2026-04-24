"use client";

import { useEffect, useRef } from "react";

/** Re-asserts httpOnly cookie from server-known mode so /inventory never drops to /choose mid-session. */
export function SyncBackendCookie({ backend }: { backend: "nosql" | "java" }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    fetch("/api/select-backend", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ backend }),
    }).catch(() => {});
  }, [backend]);
  return null;
}
