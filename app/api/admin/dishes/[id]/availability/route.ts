import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { AppError, handle, readJson } from "@/lib/http";
import { docId } from "@/lib/validate";

/** Quick sold-out switch. */
export function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const id = docId((await params).id);
    if (!(await db().fetch<number>(`count(*[_type == "dish" && _id == $id])`, { id }))) throw new AppError("Dish not found.", 404);
    await db().patch(id).set({ available: (await readJson(req)).available === true }).commit();
    return NextResponse.json({ ok: true });
  });
}
