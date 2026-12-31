import { test } from "node:test";
import assert from "node:assert/strict";
import { bestSellers, dailyProfit, expensesByCategory, lastMonths, monthlyProfit, toCsv, type FinanceInput } from "../lib/finance.ts";

// Mauritius is UTC+4, so 21:00 UTC already belongs to the next day.
const dayOf = (iso: string) => new Date(Date.parse(iso) + 4 * 3_600_000).toISOString().slice(0, 10);

const input: FinanceInput = {
  payments: [
    { amount: 500, status: "paid", confirmedAt: "2026-03-01T08:00:00Z" },
    { amount: 250.1, status: "paid", confirmedAt: "2026-03-01T09:00:00Z" },
    { amount: 999, status: "unpaid" },
    { amount: 400, status: "cancelled", confirmedAt: "2026-03-01T09:00:00Z" },
    { amount: -100, status: "paid", confirmedAt: "2026-03-02T08:00:00Z" },
    { amount: 60, status: "paid", confirmedAt: "2026-02-28T21:00:00Z" },
  ],
  movements: [
    { type: "issue", cost: 200, date: "2026-03-01" },
    { type: "waste", cost: 20, date: "2026-03-01" },
    { type: "restock", cost: 5000, date: "2026-03-01" },
    { type: "adjustment", cost: 70, date: "2026-03-01" },
  ],
  expenses: [
    { category: "wages", amount: 150, date: "2026-03-01" },
    { category: "maintenance", amount: 30.2, date: "2026-03-01" },
    { category: "transport", amount: 40, date: "2026-03-03" },
  ],
  equipment: [{ cost: 1000, quantity: 2, date: "2026-03-01" }],
};

test("daily profit follows the rule", () => {
  const rows = dailyProfit(input, "2026-03-01", "2026-03-31", dayOf);
  assert.deepEqual(rows[0], { date: "2026-03-01", sales: 810.1, stockUsed: 220, maintenance: 30.2, otherExpenses: 150, profit: 409.9 });
  assert.equal(rows[1].profit, -100, "a refund is a negative sale");
  assert.equal(rows[2].profit, -40, "an expense on a day without sales is a loss");
});

test("monthly report shows equipment on its own line", () => {
  const [feb, mar] = monthlyProfit(input, ["2026-02", "2026-03"], dayOf);
  assert.equal(feb.sales, 0, "business day is decided by the local time zone");
  assert.equal(mar.operatingProfit, 269.9);
  assert.equal(mar.equipment, 2000);
  assert.equal(mar.profitAfterEquipment, -1730.1);
});

test("expenses by category", () => {
  assert.deepEqual(expensesByCategory(input.expenses, "2026-03-01", "2026-03-02"), [["wages", 150], ["maintenance", 30.2]]);
});

test("best sellers ignore unpaid and refunded orders", () => {
  const items = [{ name: "Alouda", quantity: 2, lineTotal: 120 }];
  const orders = [
    { paymentStatus: "paid", paidAt: "2026-03-01T08:00:00Z", items },
    { paymentStatus: "refunded", paidAt: "2026-03-01T08:00:00Z", items },
    { paymentStatus: "unpaid", items },
  ];
  assert.deepEqual(bestSellers(orders, "2026-03-01", "2026-03-01", dayOf), [{ name: "Alouda", quantity: 2, revenue: 120 }]);
});

test("months and CSV", () => {
  assert.deepEqual(lastMonths("2026-02-15", 3), ["2025-12", "2026-01", "2026-02"]);
  assert.equal(toCsv([["=SUM(A1)", -5, 'a,"b"']]), `'=SUM(A1),-5,"a,""b"""`);
});
