import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/finance";
import { handle } from "@/lib/http";
import { getReport, parseRange } from "@/lib/report";

export function GET(req: Request) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const q = new URL(req.url).searchParams;
    const { from, to } = parseRange(q.get("from"), q.get("to"));
    const kind = q.get("kind") === "monthly" ? "monthly" : q.get("kind") === "payments" ? "payments" : "daily";

    let rows: (string | number)[][];
    if (kind === "payments") {
      const payments = await db().fetch<{ createdAt: string; orderNumber: string; method: string; amount: number; status: string; confirmedAt?: string; confirmedBy?: string }[]>(
        `*[_type == "payment"] | order(createdAt desc)`
      );
      rows = [["Created", "Order", "Method", "Amount", "Status", "Confirmed", "Confirmed by"],
        ...payments.map((p) => [p.createdAt, p.orderNumber, p.method, p.amount, p.status, p.confirmedAt ?? "", p.confirmedBy ?? ""])];
    } else {
      const report = await getReport(from, to);
      rows = kind === "daily"
        ? [["Date", "Sales", "Stock used", "Maintenance", "Other expenses", "Profit"],
            ...report.days.map((d) => [d.date, d.sales, d.stockUsed, d.maintenance, d.otherExpenses, d.profit])]
        : [["Month", "Sales", "Stock used", "Maintenance", "Other expenses", "Operating profit", "Equipment", "Profit after equipment"],
            ...report.months.map((m) => [m.month, m.sales, m.stockUsed, m.maintenance, m.otherExpenses, m.operatingProfit, m.equipment, m.profitAfterEquipment])];
    }
    return new Response(toCsv(rows), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="home-cho-${kind}-${to}.csv"`, "Cache-Control": "no-store" },
    });
  });
}
