import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { AppError, handle } from "@/lib/http";
import { docId } from "@/lib/validate";

export function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const id = docId((await params).id);
    if (!(await db().fetch<number>(`count(*[_type == "review" && _id == $id])`, { id }))) throw new AppError("Review not found.", 404);
    await db().delete(id);
    return NextResponse.json({ ok: true });
  });
}
