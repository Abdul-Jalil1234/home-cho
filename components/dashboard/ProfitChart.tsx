"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/lib/currency";
import type { MonthRow } from "@/lib/finance";

export default function ProfitChart({ months }: { months: MonthRow[] }) {
  const data = months.map((m) => ({ ...m, costs: Math.round((m.sales - m.operatingProfit) * 100) / 100 }));
  return (
    <div className="h-72" role="img" aria-label="Monthly sales, costs and operating profit. The same figures are in the table below.">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" fontSize={11} />
          <YAxis fontSize={11} />
          <Tooltip formatter={(v) => formatCurrency(Number(v))} />
          <Legend />
          <Bar dataKey="sales" name="Sales" fill="var(--brand-dark, #111111)" />
          <Bar dataKey="costs" name="Costs" fill="var(--brand-accent, #ff5a36)" />
          <Bar dataKey="operatingProfit" name="Operating profit" fill="#16a34a" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
