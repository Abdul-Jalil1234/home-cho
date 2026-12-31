import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { handle, readJson } from "@/lib/http";
import { confirmPayment, refundOrder, setStatus } from "@/lib/orders";
import { docId, oneOf } from "@/lib/validate";

export function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const id = docId((await params).id);
    const body = await readJson(req);
    const action = oneOf(body.action, ["confirm", "status", "refund"] as const, "Action");
    const by = guard.viewer.email;
    if (action === "confirm") await confirmPayment(id, by);
    else if (action === "refund") await refundOrder(id, by);
    else await setStatus(id, oneOf(body.status, ["preparing", "ready", "completed", "cancelled"] as const, "Status"), by);
    return NextResponse.json({ ok: true });
  });
}
