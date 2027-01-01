"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import StatusBadge from "@/components/StatusBadge";
import { api } from "@/lib/client-api";
import { formatCurrency } from "@/lib/currency";
import { formatDateTime } from "@/lib/dates";
import { sumMoney } from "@/lib/money";
import { METHOD_LABEL } from "@/lib/status";
import { inputClass, primaryButton, smallButton, State, Table } from "./ui";
import { useApi } from "./useApi";

type Data = {
  dishes: { _id: string; name: string; price: number }[];
  payments: {
    _id: string; orderId: string; orderNumber: string; method: keyof typeof METHOD_LABEL; amount: number; status: string;
    createdAt: string; confirmedAt?: string; confirmedBy?: string; walkIn?: boolean; reference?: string;
  }[];
};

export default function Sales() {
  const { data, error, reload } = useApi<Data>("/api/finance/sales");
  const [lines, setLines] = useState([{ dishId: "", quantity: 1 }]);
  const [amount, setAmount] = useState("");
  const [paid, setPaid] = useState(true);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(done);
      reload();
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const items = lines.filter((l) => l.dishId);
    if (!items.length) return void toast.error("Add at least one dish.");
    const ok = await run(() => api("/api/finance/walk-in", "POST", { items, amount, paid, method: f.get("method"), customerName: f.get("customerName") }), "Sale recorded");
    if (ok) {
      form.reset();
      setLines([{ dishId: "", quantity: 1 }]);
      setAmount("");
    }
  };

  if (!data) return <State error={error} loading />;
  const menuTotal = sumMoney(lines.map((l) => (data.dishes.find((d) => d._id === l.dishId)?.price ?? 0) * l.quantity));
  const set = (i: number, patch: Partial<(typeof lines)[number]>) => setLines(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <div className="space-y-8">
      <form onSubmit={save} className="max-w-xl space-y-3 rounded-xl border p-4">
        <h2 className="text-lg font-bold">Walk-in sale</h2>
        {lines.map((line, i) => (
          <div key={i} className="flex gap-2">
            <select aria-label="Dish" value={line.dishId} onChange={(e) => set(i, { dishId: e.target.value })} className={inputClass}>
              <option value="">Choose a dish...</option>
              {data.dishes.map((d) => <option key={d._id} value={d._id}>{d.name} - {formatCurrency(d.price)}</option>)}
            </select>
            <input aria-label="Quantity" type="number" min="1" max="99" value={line.quantity} onChange={(e) => set(i, { quantity: Number(e.target.value) })} className={`${inputClass} w-20`} />
            {lines.length > 1 && <button type="button" className={smallButton} onClick={() => setLines(lines.filter((_, j) => j !== i))}>Remove</button>}
          </div>
        ))}
        <button type="button" className={smallButton} onClick={() => setLines([...lines, { dishId: "", quantity: 1 }])}>Add dish</button>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-semibold">Amount<input type="number" min="0" step="any" value={amount} placeholder={String(menuTotal)} onChange={(e) => setAmount(e.target.value)} className={inputClass} /></label>
          <label className="text-sm font-semibold">Method
            <select name="method" className={inputClass}>{Object.entries(METHOD_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label className="text-sm font-semibold">Customer (optional)<input name="customerName" maxLength={80} className={inputClass} /></label>
        </div>
        <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} />Already paid</label>
        <button disabled={busy} className={primaryButton}>Record sale</button>
      </form>

      <section className="space-y-2">
        <div className="flex justify-between">
          <h2 className="text-lg font-bold">Payments ledger</h2>
          <a href="/api/finance/export?kind=payments" download className="text-sm font-semibold text-shop_light_green">Export CSV</a>
        </div>
        <Table
          head={["Date", "Order", "Method", "Amount", "Status", "Confirmed by", "Actions"]}
          rows={data.payments.map((p) => [
            formatDateTime(p.createdAt),
            <span key="o">{p.orderNumber}{p.walkIn && <span className="block text-xs text-light-color">walk-in</span>}</span>,
            <span key="m">{METHOD_LABEL[p.method]}{p.reference && <span className="block text-xs text-light-color">{p.reference}</span>}</span>,
            <span key="a" className={p.amount < 0 ? "text-red-600" : ""}>{formatCurrency(p.amount)}</span>,
            <StatusBadge key="s" value={p.amount < 0 ? "refunded" : p.status} />,
            p.confirmedBy ? <span key="c">{p.confirmedBy}<span className="block text-xs text-light-color">{formatDateTime(p.confirmedAt)}</span></span> : "-",
            p.status === "unpaid" ? (
              <div key="x" className="flex gap-1">
                <button type="button" disabled={busy} className={`${smallButton} bg-green-600 text-white`}
                  onClick={() => window.confirm(`Mark ${p.orderNumber} as paid?`) && run(() => api(`/api/admin/orders/${p.orderId}`, "POST", { action: "confirm" }), "Payment confirmed")}>Mark paid</button>
                {p.walkIn && (
                  <button type="button" disabled={busy} className={`${smallButton} text-red-600`}
                    onClick={() => window.confirm("Void this walk-in sale?") && run(() => api(`/api/admin/orders/${p.orderId}`, "POST", { action: "status", status: "cancelled" }), "Voided")}>Void</button>
                )}
              </div>
            ) : null,
          ])}
        />
      </section>
    </div>
  );
}
