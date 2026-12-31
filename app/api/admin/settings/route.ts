import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { handle, readJson } from "@/lib/http";
import { docId, str } from "@/lib/validate";

export function PUT(req: Request) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const body = await readJson(req);
    const dish = body.dishOfTheDayId ? docId(body.dishOfTheDayId, "Dish") : null;
    await db().createOrReplace({
      _id: "private.siteSettings", _type: "siteSettings",
      bankName: str(body.bankName, "Bank name", 80),
      accountName: str(body.accountName, "Account name", 80),
      accountNumber: str(body.accountNumber, "Account number", 40),
      pickupLocation: str(body.pickupLocation, "Pickup location", 200),
      ...(dish ? { dishOfTheDay: { _type: "reference", _ref: dish, _weak: true } } : {}),
    });
    return NextResponse.json({ ok: true });
  });
}
