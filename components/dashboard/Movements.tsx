"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";
import { formatCurrency } from "@/lib/currency";
import { dayKey } from "@/lib/dates";
import { inputClass, primaryButton, State, Table } from "./ui";
import { useApi } from "./useApi";

type Data = {
  ingredients: { _id: string; name: string; unit: string; quantity: number }[];
  movements: { _id: string; ingredientName: string; unit: string; type: string; quantity: number; cost: number; date: string; note?: string; by?: string }[];
};

const TYPES: [string, string][] = [["issue", "Kitchen issue (taken out to cook)"], ["waste", "Waste"], ["restock", "Restock"], ["adjustment", "Stock count correction"]];

export default function Movements() {
  const { data, error, reload } = useApi<Data>("/api/finance/movements");
  const [type, setType] = useState("issue");
  const [busy, setBusy] = useState(false);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setBusy(true);
    try {
      await api("/api/finance/movements", "POST", body);
      toast.success("Recorded");
      form.reset();
      setType(String(body.type));
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <State error={error} loading />;
  return (
    <div className="space-y-6">
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-3 items-end">
        <label className="text-sm font-semibold">What happened
          <select name="type" value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
            {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Ingredient
          <select name="ingredientId" required className={inputClass}>
            <option value="">Choose...</option>
            {data.ingredients.map((i) => <option key={i._id} value={i._id}>{i.name} ({i.quantity} {i.unit})</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">{type === "adjustment" ? "Counted quantity" : "Quantity"}<input name="quantity" type="number" min="0" step="any" required className={inputClass} /></label>
        {type === "restock" && <label className="text-sm font-semibold">Price per unit (optional)<input name="unitCost" type="number" min="0" step="any" className={inputClass} /></label>}
        <label className="text-sm font-semibold">Date<input name="date" type="date" required defaultValue={dayKey()} className={inputClass} /></label>
        <label className="text-sm font-semibold">Note<input name="note" maxLength={300} className={inputClass} /></label>
        <button disabled={busy} className={primaryButton}>Record</button>
      </form>
      <Table
        head={["Date", "Type", "Ingredient", "Quantity", "Cost", "Note", "By"]}
        rows={data.movements.map((m) => [m.date, TYPES.find(([v]) => v === m.type)?.[1].split(" (")[0] ?? m.type, m.ingredientName, `${m.quantity} ${m.unit}`, formatCurrency(m.cost), m.note || "-", m.by])}
      />
    </div>
  );
}
