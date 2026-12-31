import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminEmails } from "@/lib/adminUtils";
import { formatCurrency } from "@/lib/currency";
import { dayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { handle } from "@/lib/http";
import { sumMoney } from "@/lib/money";
import { getReport } from "@/lib/report";

const authorised = (req: Request) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
};

/** Called once a day by Vercel Cron (see vercel.json). */
export function GET(req: Request) {
  return handle(async () => {
    if (!authorised(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const today = dayKey();
    const [{ days, sellers }, stock] = await Promise.all([
      getReport(today, today),
      db().fetch<{ low: string[]; unpaid: { total: number }[] }>(`{
        "low": *[_type == "ingredient" && quantity <= lowStockLevel].name,
        "unpaid": *[_type == "order" && paymentStatus == "unpaid" && status != "cancelled"]{total}
      }`),
    ]);
    const d = days[0] ?? { sales: 0, stockUsed: 0, maintenance: 0, otherExpenses: 0, profit: 0 };
    const message = [
      `Sales: ${formatCurrency(d.sales)}`,
      `Stock used: ${formatCurrency(d.stockUsed)}`,
      `Maintenance: ${formatCurrency(d.maintenance)}`,
      `Other expenses: ${formatCurrency(d.otherExpenses)}`,
      `Profit: ${formatCurrency(d.profit)}`,
      `Best seller: ${sellers[0] ? `${sellers[0].name} (${sellers[0].quantity})` : "none"}`,
      `Awaiting payment: ${stock.unpaid.length} order(s), ${formatCurrency(sumMoney(stock.unpaid.map((o) => o.total)))}`,
      `Low stock: ${stock.low.join(", ") || "none"}`,
    ].join("\n");
    const sent = await Promise.all(getAdminEmails().map((to) => sendEmail(to, `Daily summary ${today}`, message, "/finance")));
    return NextResponse.json({ ok: true, sent: sent.filter(Boolean).length });
  });
}
