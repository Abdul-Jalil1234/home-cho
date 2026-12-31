import "server-only";
import { db } from "./db";
import { addDays, dayKey, isDayKey } from "./dates";
import { bestSellers, dailyProfit, expensesByCategory, lastMonths, monthlyProfit, type FinanceInput, type SoldOrder } from "./finance";

const MONTHS = 12;

export function parseRange(from?: string | null, to?: string | null) {
  const end = isDayKey(to) ? to : dayKey();
  let start = isDayKey(from) ? from : addDays(end, -29);
  if (start > end) start = end;
  return { from: start, to: end };
}

/** Loads the records once and derives every report from lib/finance.ts. */
export async function getReport(from: string, to: string) {
  const months = lastMonths(to, MONTHS);
  const first = from < `${months[0]}-01` ? from : `${months[0]}-01`;
  const data = await db().fetch<FinanceInput & { orders: SoldOrder[] }>(
    `{
      "payments": *[_type == "payment" && status == "paid" && confirmedAt >= $since]{amount, status, confirmedAt},
      "movements": *[_type == "stockMovement" && type in ["issue", "waste"] && date >= $first]{type, cost, date},
      "expenses": *[_type == "expense" && date >= $first]{category, amount, date},
      "equipment": *[_type == "utensil" && date >= $first]{cost, quantity, date},
      "orders": *[_type == "order" && paymentStatus == "paid" && paidAt >= $since]{paymentStatus, paidAt, items}
    }`,
    { first, since: `${addDays(first, -1)}T00:00:00Z` }
  );
  const days = dailyProfit(data, from, to, dayKey);
  return {
    days,
    months: monthlyProfit(data, months, dayKey),
    categories: expensesByCategory(data.expenses, from, to),
    sellers: bestSellers(data.orders, from, to, dayKey).slice(0, 10),
  };
}
