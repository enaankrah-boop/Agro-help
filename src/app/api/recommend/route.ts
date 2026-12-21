import { NextResponse } from "next/server";
import { recommend } from "@/lib/engine";
import type { FarmProfile } from "@/lib/types";

/**
 * POST /api/recommend  { profile: FarmProfile }  →  RecommendResult
 *
 * The same engine the web app runs in the browser. Use this from future
 * channels (WhatsApp, SMS) so every channel gives the same advice.
 * Later: log inputs, scores and catalogue version here (spec Section 5, traceability).
 */
export async function POST(req: Request) {
  let body: { profile?: FarmProfile };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send JSON: { profile }" }, { status: 400 });
  }
  const p = body.profile;
  const ok =
    p &&
    typeof p.zone === "string" &&
    typeof p.land === "string" &&
    typeof p.water === "string" &&
    typeof p.budget === "string" &&
    typeof p.goal === "string" &&
    p.provenance;
  if (!ok) return NextResponse.json({ error: "profile is missing required fields" }, { status: 400 });
  return NextResponse.json(recommend(p));
}
