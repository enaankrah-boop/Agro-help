import "server-only";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { isSessionConfigured } from "./session";

export const isDev = process.env.NODE_ENV !== "production";

/** Returns the db, or a 503 response if the database or session secret isn't set up yet. */
export function requireBackend() {
  if (!db || !isSessionConfigured()) {
    return {
      db: null,
      error: NextResponse.json(
        // Setup hints only in development; the public sees a plain message.
        isDev ? { error: "backend_not_configured", hint: "Set DATABASE_URL and SESSION_SECRET in .env.local" } : { error: "unavailable" },
        { status: 503 },
      ),
    } as const;
  }
  return { db, error: null } as const;
}

export function serverError(e: unknown) {
  // Full details go to the server log only, never to the browser.
  console.error("[api]", e);
  return NextResponse.json({ error: "server_error" }, { status: 500 });
}

/** Rejects bodies over this size before parsing (cheap protection against abuse). */
export async function readJson(req: Request, maxBytes = 32_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new Error("too_large");
  return JSON.parse(text);
}
