import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

/**
 * Anonymous farmer session. No passwords: the cookie holds the farmer's id plus
 * a signature made with SESSION_SECRET, so it can't be forged or changed.
 * httpOnly = page scripts can't read it.
 */
export const COOKIE_NAME = "agrohelp_farmer";
const ONE_YEAR = 60 * 60 * 24 * 365;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function secret(): string | null {
  const s = process.env.SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}

export function isSessionConfigured(): boolean {
  return secret() !== null;
}

function sign(id: string, key: string): string {
  return createHmac("sha256", key).update(id).digest("base64url");
}

export function makeToken(id: string): string {
  const key = secret();
  if (!key) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return `${id}.${sign(id, key)}`;
}

export function verifyToken(token: string | undefined): string | null {
  const key = secret();
  if (!key || !token) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 0) return null;
  const id = token.slice(0, dot);
  if (!UUID.test(id)) return null;
  const given = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(sign(id, key));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return id;
}

export async function currentFarmerId(): Promise<string | null> {
  const store = await cookies();
  return verifyToken(store.get(COOKIE_NAME)?.value);
}

export function setFarmerCookie(res: NextResponse, id: string) {
  res.cookies.set(COOKIE_NAME, makeToken(id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR,
  });
}

export function clearFarmerCookie(res: NextResponse) {
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}
