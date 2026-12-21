import { NextResponse } from "next/server";
import { createFarmer, farmerExists, syncFarmer } from "@/db/repo";
import { isDev, readJson, requireBackend, serverError } from "@/lib/api";
import { currentFarmerId, setFarmerCookie } from "@/lib/session";
import { SyncSchema } from "@/lib/validation";

/**
 * POST /api/me/sync — save the farmer's details.
 * The app only calls this when the farmer chose "Yes, remember" (spec Section 6 consent).
 * First call creates an anonymous farmer and sets the cookie.
 */
export async function POST(req: Request) {
  const { db, error } = requireBackend();
  if (error) return error;

  let body;
  try {
    body = SyncSchema.safeParse(await readJson(req));
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.success)
    return NextResponse.json(
      isDev ? { error: "invalid_body", issues: body.error.issues.slice(0, 5) } : { error: "invalid_body" },
      { status: 400 },
    );

  try {
    let id = await currentFarmerId();
    let isNew = false;
    if (!id || !(await farmerExists(db, id))) {
      id = await createFarmer(db);
      isNew = true;
    }
    await syncFarmer(db, id, body.data);
    const res = NextResponse.json({ ok: true });
    if (isNew) setFarmerCookie(res, id);
    return res;
  } catch (e) {
    return serverError(e);
  }
}
