import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { handle, readJson } from "@/lib/http";
import { createOrder, parseItems } from "@/lib/orders";
import { num, oneOf, str } from "@/lib/validate";

/** Owner-entered sale at the counter. Counts as revenue only once paid. */
export function POST(req: Request) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const body = await readJson(req);
    const order = await createOrder({
      items: parseItems(body.items),
      method: oneOf(body.method, ["in_person", "bank_transfer"] as const, "Payment method"),
      customerName: str(body.customerName, "Name", 80) || "Walk-in customer",
      amount: body.amount === "" || body.amount === undefined ? undefined : num(body.amount, "Amount"),
      walkIn: true,
      paid: body.paid === true,
      by: guard.viewer.email,
    });
    return NextResponse.json(order, { status: 201 });
  });
}
