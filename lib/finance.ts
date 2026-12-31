/**
 * The one place profit is calculated. Dashboard, charts and CSV exports all use it.
 *
 *   profit = sales - (stock used + maintenance + other expenses)
 *
 * Pure functions, no I/O. Amounts are summed in whole cents.
 */

export type FinanceInput = {
  /** Refunds are payments with a negative amount and status "paid". */
  payments: { amount: number; status: string; confirmedAt?: string }[];
  movements: { type: string; cost: number; date: string }[];
  expenses: { category: string; amount: number; date: string }[];
  /** Utensil and equipment purchases: never part of daily or operating profit. */
  equipment: { cost: number; quantity: number; date: string }[];
};

export type DayRow = { date: string; sales: number; stockUsed: number; maintenance: number; otherExpenses: number; profit: number };
export type MonthRow = Omit<DayRow, "date" | "profit"> & {
  month: string; operatingProfit: number; equipment: number; profitAfterEquipment: number;
};

type Totals = { sales: number; stockUsed: number; maintenance: number; otherExpenses: number; equipment: number };
const zero = (): Totals => ({ sales: 0, stockUsed: 0, maintenance: 0, otherExpenses: 0, equipment: 0 });
const cents = (n: number) => Math.round((Number(n) || 0) * 100);
const operating = (t: Totals) => t.sales - (t.stockUsed + t.maintenance + t.otherExpenses);

function collect(input: FinanceInput, dayOf: (instant: string) => string): Map<string, Totals> {
  const days = new Map<string, Totals>();
  const add = (date: string, key: keyof Totals, value: number) => {
    if (!days.has(date)) days.set(date, zero());
    days.get(date)![key] += value;
  };
  for (const p of input.payments) {
    if (p.status === "paid" && p.confirmedAt) add(dayOf(p.confirmedAt), "sales", cents(p.amount));
  }
  for (const m of input.movements) {
    if (m.type === "issue" || m.type === "waste") add(m.date, "stockUsed", cents(m.cost));
  }
  for (const e of input.expenses) add(e.date, e.category === "maintenance" ? "maintenance" : "otherExpenses", cents(e.amount));
  for (const u of input.equipment) add(u.date, "equipment", cents(u.cost * u.quantity));
  return days;
}

const inRange = (date: string, from: string, to: string) => date >= from && date <= to;

/** Profit for each day with activity between from and to (YYYY-MM-DD, inclusive). */
export function dailyProfit(input: FinanceInput, from: string, to: string, dayOf: (instant: string) => string): DayRow[] {
  return [...collect(input, dayOf)]
    .filter(([date, t]) => inRange(date, from, to) && (t.sales || t.stockUsed || t.maintenance || t.otherExpenses))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, t]) => ({
      date, sales: t.sales / 100, stockUsed: t.stockUsed / 100, maintenance: t.maintenance / 100,
      otherExpenses: t.otherExpenses / 100, profit: operating(t) / 100,
    }));
}

/** Monthly totals for the given months (YYYY-MM): operating profit, equipment, profit after equipment. */
export function monthlyProfit(input: FinanceInput, months: string[], dayOf: (instant: string) => string): MonthRow[] {
  const days = collect(input, dayOf);
  return months.map((month) => {
    const t = zero();
    for (const [date, d] of days) {
      if (date.startsWith(month)) for (const k of Object.keys(t) as (keyof Totals)[]) t[k] += d[k];
    }
    return {
      month, sales: t.sales / 100, stockUsed: t.stockUsed / 100, maintenance: t.maintenance / 100,
      otherExpenses: t.otherExpenses / 100, operatingProfit: operating(t) / 100, equipment: t.equipment / 100,
      profitAfterEquipment: (operating(t) - t.equipment) / 100,
    };
  });
}

export function expensesByCategory(expenses: FinanceInput["expenses"], from: string, to: string): [string, number][] {
  const totals = new Map<string, number>();
  for (const e of expenses) {
    if (inRange(e.date, from, to)) totals.set(e.category, (totals.get(e.category) ?? 0) + cents(e.amount));
  }
  return [...totals].map(([c, v]): [string, number] => [c, v / 100]).sort((a, b) => b[1] - a[1]);
}

export type SoldOrder = { paymentStatus: string; paidAt?: string; items: { name: string; quantity: number; lineTotal: number }[] };

/** Dishes sold on orders that are paid (not refunded), by quantity. */
export function bestSellers(orders: SoldOrder[], from: string, to: string, dayOf: (instant: string) => string) {
  const totals = new Map<string, { quantity: number; cents: number }>();
  for (const o of orders) {
    if (o.paymentStatus !== "paid" || !o.paidAt || !inRange(dayOf(o.paidAt), from, to)) continue;
    for (const i of o.items) {
      const t = totals.get(i.name) ?? { quantity: 0, cents: 0 };
      totals.set(i.name, { quantity: t.quantity + i.quantity, cents: t.cents + cents(i.lineTotal) });
    }
  }
  return [...totals]
    .map(([name, t]) => ({ name, quantity: t.quantity, revenue: t.cents / 100 }))
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue);
}

/** The last `count` months ending with the month of `today`, oldest first. */
export function lastMonths(today: string, count: number): string[] {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(year, month - count + i, 1)).toISOString().slice(0, 7));
}

/** CSV with spreadsheet formula injection neutralised. */
export function toCsv(rows: (string | number)[][]): string {
  const cell = (v: string | number) => {
    let s = String(v);
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
