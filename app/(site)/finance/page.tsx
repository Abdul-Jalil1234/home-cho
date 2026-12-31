import ProfitChart from "@/components/dashboard/ProfitChart";
import { inputClass, primaryButton, Stat, Table } from "@/components/dashboard/ui";
import { requireAdminPage } from "@/lib/adminAuth";
import { formatCurrency as money } from "@/lib/currency";
import { db } from "@/lib/db";
import { sumMoney } from "@/lib/money";
import { getReport, parseRange } from "@/lib/report";

export default async function FinancePage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  await requireAdminPage();
  const params = await searchParams;
  const { from, to } = parseRange(params.from, params.to);
  const [{ days, months, categories, sellers }, low] = await Promise.all([
    getReport(from, to),
    db().fetch<{ name: string; quantity: number; unit: string }[]>(`*[_type == "ingredient" && quantity <= lowStockLevel] | order(name asc){name, quantity, unit}`),
  ]);
  const signed = (n: number) => <span className={n < 0 ? "font-semibold text-red-600" : "font-semibold"}>{money(n)}</span>;
  const sales = sumMoney(days.map((d) => d.sales));
  const profit = sumMoney(days.map((d) => d.profit));
  const csv = (kind: string) => `/api/finance/export?kind=${kind}&from=${from}&to=${to}`;
  return (
    <div className="space-y-8">
      {low.length > 0 && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          <strong>Low stock:</strong> {low.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(", ")}
        </div>
      )}
      <form className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">From<input type="date" name="from" defaultValue={from} className={inputClass} /></label>
        <label className="text-sm font-semibold">To<input type="date" name="to" defaultValue={to} className={inputClass} /></label>
        <button className={primaryButton}>Show</button>
      </form>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Sales" value={money(sales)} />
        <Stat label="Costs" value={money(sumMoney(days.map((d) => d.stockUsed + d.maintenance + d.otherExpenses)))} />
        <Stat label="Profit" value={money(profit)} tone={profit < 0 ? "bad" : undefined} />
        <Stat label="Sales days" value={days.filter((d) => d.sales !== 0).length} />
      </div>

      <section className="space-y-2">
        <div className="flex justify-between"><h2 className="text-lg font-bold">Profit by day</h2><a className="text-sm font-semibold text-shop_light_green" href={csv("daily")}>Export CSV</a></div>
        <Table empty="No activity in this period." head={["Date", "Sales", "Stock used", "Maintenance", "Other", "Profit"]}
          rows={days.map((d) => [d.date, money(d.sales), money(d.stockUsed), money(d.maintenance), money(d.otherExpenses), signed(d.profit)])} />
      </section>

      <section className="space-y-2">
        <div className="flex justify-between"><h2 className="text-lg font-bold">Month by month</h2><a className="text-sm font-semibold text-shop_light_green" href={csv("monthly")}>Export CSV</a></div>
        <ProfitChart months={months} />
        <Table head={["Month", "Sales", "Stock used", "Maintenance", "Other", "Operating profit", "Equipment", "After equipment"]}
          rows={[...months].reverse().map((m) => [m.month, money(m.sales), money(m.stockUsed), money(m.maintenance), money(m.otherExpenses), signed(m.operatingProfit), money(m.equipment), signed(m.profitAfterEquipment)])} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-2">
          <h2 className="text-lg font-bold">Best-selling dishes</h2>
          <Table empty="No paid sales yet." head={["Dish", "Sold", "Revenue"]} rows={sellers.map((s) => [s.name, s.quantity, money(s.revenue)])} />
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold">Expenses by category</h2>
          <Table empty="No expenses in this period." head={["Category", "Amount"]} rows={categories.map(([c, v]) => [<span key={c} className="capitalize">{c}</span>, money(v)])} />
        </section>
      </div>
    </div>
  );
}
