import { NextResponse } from "next/server";
import { requireUser } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { handle, rateLimit, readJson } from "@/lib/http";
import { createOrder, parseItems } from "@/lib/orders";
import { oneOf, str } from "@/lib/validate";

export function POST(req: Request) {
  return handle(async () => {
    rateLimit(req, "orders", 10);
    const guard = await requireUser();
    if (!guard.ok) return guard.response;
    const { userId, email, name } = guard.viewer;
    const body = await readJson(req);
    const items = parseItems(body.items);
    const method = oneOf(body.method, ["in_person", "bank_transfer"] as const, "Payment method");
    const phone = str(body.phone, "Phone", 30);
    const order = await createOrder({
      items, method, clerkUserId: userId, email, customerName: name, phone,
      note: str(body.note, "Note", 300),
      transferReference: method === "bank_transfer" ? str(body.transferReference, "Transfer reference", 60) : "",
      by: "customer",
    });
    const id = `private.customer.${userId}`;
    await db().transaction()
      .createIfNotExists({ _id: id, _type: "customer", clerkUserId: userId, emailNotifications: true })
      .patch(id, (p) => p.set({ email, name, ...(phone ? { phone } : {}) }))
      .commit();
    return NextResponse.json(order, { status: 201 });
  });
}
