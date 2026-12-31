import { NextResponse } from "next/server";
import { requireUser } from "@/lib/adminAuth";
import { handle, rateLimit } from "@/lib/http";
import { cancelByCustomer } from "@/lib/orders";
import { docId } from "@/lib/validate";

export function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    rateLimit(req, "cancel", 10);
    const guard = await requireUser();
    if (!guard.ok) return guard.response;
    await cancelByCustomer(docId((await params).id), guard.viewer.userId);
    return NextResponse.json({ ok: true });
  });
}
