import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { isDayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { AppError, handle, readJson } from "@/lib/http";
import { recordMovement } from "@/lib/stock";
import { docId, num, oneOf, str } from "@/lib/validate";

export function GET() {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const data = await db().fetch(`{
      "ingredients": *[_type == "ingredient"] | order(name asc){_id, name, unit, quantity},
      "movements": *[_type == "stockMovement"] | order(date desc, createdAt desc)[0...200]
    }`);
    return NextResponse.json(data);
  });
}

export function POST(req: Request) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const body = await readJson(req);
    if (!isDayKey(body.date)) throw new AppError("Date is required.");
    const type = oneOf(body.type, ["restock", "issue", "waste", "adjustment"] as const, "Type");
    await recordMovement({
      ingredientId: docId(body.ingredientId, "Ingredient"),
      type,
      quantity: num(body.quantity, "Quantity"),
      unitCost: type === "restock" && body.unitCost !== "" && body.unitCost !== undefined ? num(body.unitCost, "Cost per unit") : undefined,
      date: body.date,
      note: str(body.note, "Note", 300),
      by: guard.viewer.email,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  });
}
