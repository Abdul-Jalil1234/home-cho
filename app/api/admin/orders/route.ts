import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { handle } from "@/lib/http";

export function GET(req: Request) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const p = new URL(req.url).searchParams;
    const q = (p.get("q") ?? "").trim().slice(0, 60);
    const orders = await db().fetch(
      `*[_type == "order"
        && ($status == "" || status == $status)
        && ($payment == "" || paymentStatus == $payment)
        && ($q == "" || orderNumber match $term || customerName match $term || transferReference match $term)
      ] | order(placedAt desc)[0...200]`,
      { status: p.get("status") ?? "", payment: p.get("payment") ?? "", q, term: `${q}*` }
    );
    return NextResponse.json({ orders });
  });
}
