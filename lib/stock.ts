import "server-only";
import { db, privateId } from "./db";
import { AppError } from "./http";
import { round2 } from "./money";
import { notifyOwner } from "./notify";

export type MovementType = "restock" | "issue" | "waste" | "adjustment";
type Ingredient = { _id: string; _rev: string; name: string; unit: string; quantity: number; costPerUnit: number; lowStockLevel: number; lowAlertSent?: boolean };

const qty = (n: number) => Math.round(n * 1000) / 1000;

/** One low-stock alert per shortage: the flag is cleared when stock is back above the level. */
export async function checkLowStock(id: string): Promise<void> {
  const i = await db().fetch<Ingredient | null>(`*[_type == "ingredient" && _id == $id][0]`, { id });
  if (!i) return;
  const low = i.quantity <= i.lowStockLevel;
  if (low === !!i.lowAlertSent) return;
  await db().patch(id).ifRevisionId(i._rev).set({ lowAlertSent: low }).commit();
  if (low) notifyOwner({ title: "Low stock", message: `${i.name} is low: ${i.quantity} ${i.unit} left (alert level ${i.lowStockLevel}).`, link: "/finance/ingredients" });
}

export async function recordMovement(input: {
  ingredientId: string;
  type: MovementType;
  /** Amount moved. For an adjustment this is the new counted quantity. */
  quantity: number;
  /** Price per unit paid, restock only. */
  unitCost?: number;
  date: string;
  note: string;
  by: string;
}): Promise<void> {
  const item = await db().fetch<Ingredient | null>(`*[_type == "ingredient" && _id == $id][0]`, { id: input.ingredientId });
  if (!item) throw new AppError("Ingredient not found.", 404);
  const { type } = input;
  if (input.quantity < 0 || (type !== "adjustment" && input.quantity === 0)) throw new AppError("Enter a quantity above zero.");

  let next: number;
  let moved = input.quantity;
  let unitCost = item.costPerUnit;
  let average = item.costPerUnit;
  if (type === "restock") {
    next = qty(item.quantity + moved);
    unitCost = input.unitCost ?? item.costPerUnit;
    // Weighted average, so later issues are valued at what the stock on hand really cost.
    average = round2((item.quantity * item.costPerUnit + moved * unitCost) / next);
  } else if (type === "adjustment") {
    next = qty(input.quantity);
    moved = qty(next - item.quantity);
  } else {
    if (moved > item.quantity) throw new AppError(`Only ${item.quantity} ${item.unit} of ${item.name} in stock.`, 409);
    next = qty(item.quantity - moved);
  }

  // ifRevisionId makes two people moving the same stock at once fail safely.
  await db()
    .transaction()
    .patch(item._id, (p) => p.ifRevisionId(item._rev).set({ quantity: next, costPerUnit: average }))
    .create({
      _id: privateId("stockMovement"), _type: "stockMovement",
      ingredient: { _type: "reference", _ref: item._id, _weak: true }, ingredientName: item.name, unit: item.unit, type,
      quantity: moved, unitCost, cost: round2(Math.abs(moved) * unitCost), date: input.date, note: input.note, by: input.by,
      createdAt: new Date().toISOString(),
    })
    .commit();
  // The movement is saved: a failed alert must not make the user record it twice.
  await checkLowStock(item._id).catch((e) => console.error("Low stock check failed:", e));
}
