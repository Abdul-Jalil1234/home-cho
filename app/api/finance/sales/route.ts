import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { handle } from "@/lib/http";

export function GET() {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const data = await db().fetch(`{
      "dishes": *[_type == "dish"] | order(name asc){_id, name, price},
      "payments": *[_type == "payment"] | order(createdAt desc)[0...300]{
        _id, "orderId": order._ref, orderNumber, method, amount, status, createdAt, confirmedAt, confirmedBy, reference, "walkIn": order->walkIn
      }
    }`);
    return NextResponse.json(data);
  });
}
