import { NextResponse } from "next/server";
import { deleteFarmer, loadFarmer } from "@/db/repo";
import { requireBackend, serverError } from "@/lib/api";
import { clearFarmerCookie, currentFarmerId } from "@/lib/session";

/** GET /api/me — restore a returning farmer's saved details. */
export async function GET() {
  const { db, error } = requireBackend();
  if (error) return error;
  try {
    const id = await currentFarmerId();
    if (!id) return NextResponse.json({ state: null });
    const state = await loadFarmer(db, id);
    const res = NextResponse.json({ state });
    if (!state) clearFarmerCookie(res); // farmer was deleted; drop the stale cookie
    return res;
  } catch (e) {
    return serverError(e);
  }
}

/** DELETE /api/me — "Delete my data". Removes everything on the server and the cookie. */
export async function DELETE() {
  const { db, error } = requireBackend();
  if (error) return error;
  try {
    const id = await currentFarmerId();
    if (id) await deleteFarmer(db, id);
    const res = NextResponse.json({ deleted: Boolean(id) });
    clearFarmerCookie(res);
    return res;
  } catch (e) {
    return serverError(e);
  }
}
