import { NextResponse } from "next/server";
import { requireUser } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { handle, rateLimit, readJson } from "@/lib/http";
import { str } from "@/lib/validate";

export function PATCH(req: Request) {
  return handle(async () => {
    rateLimit(req, "account", 20);
    const guard = await requireUser();
    if (!guard.ok) return guard.response;
    const { userId, email, name } = guard.viewer;
    const body = await readJson(req);
    const id = `private.customer.${userId}`;
    await db().transaction()
      .createIfNotExists({ _id: id, _type: "customer", clerkUserId: userId })
      .patch(id, (p) => p.set({ email, name, phone: str(body.phone, "Phone", 30), emailNotifications: body.emailNotifications === true }))
      .commit();
    return NextResponse.json({ ok: true });
  });
}
