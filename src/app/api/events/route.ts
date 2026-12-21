import { NextResponse } from "next/server";
import { farmerExists, logEvent } from "@/db/repo";
import { readJson, requireBackend, serverError } from "@/lib/api";
import { currentFarmerId } from "@/lib/session";
import { EventSchema } from "@/lib/validation";

/**
 * POST /api/events — log one step for the success measures (spec Section 7).
 * Only for farmers who agreed to be remembered (they have a cookie). Everyone else: ignored.
 */
export async function POST(req: Request) {
  const { db, error } = requireBackend();
  if (error) return error;

  let body;
  try {
    body = EventSchema.safeParse(await readJson(req, 8_000));
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  try {
    const id = await currentFarmerId();
    if (!id || !(await farmerExists(db, id))) return new NextResponse(null, { status: 204 });
    await logEvent(db, id, body.data);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
