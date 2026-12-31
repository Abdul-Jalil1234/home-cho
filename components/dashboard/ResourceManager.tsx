"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";
import { formatCurrency } from "@/lib/currency";
import { dayKey } from "@/lib/dates";
import type { Resource } from "@/lib/fields";
import FieldInput, { type Option, type RecipeValue } from "./FieldInput";
import { primaryButton, smallButton, State, Table } from "./ui";
import { useApi } from "./useApi";

type Item = { _id: string } & Record<string, unknown>;
type Values = Record<string, unknown>;
const MONEY = new Set(["price", "cost", "costPerUnit", "amount"]);

/** Stored document to form values. */
function toForm(resource: Resource, item: Item): Values {
  return Object.fromEntries(
    resource.fields.map((f) => {
      const v = item[f.name] as { asset?: { _ref: string }; _ref?: string } | undefined;
      if (f.type === "ref") return [f.name, v?._ref ?? ""];
      if (f.type === "image" || f.type === "video") return [f.name, v?.asset?._ref ?? ""];
      if (f.type === "images") return [f.name, ((item[f.name] ?? []) as { asset: { _ref: string } }[]).map((i) => i.asset._ref)];
      if (f.type === "recipe") {
        const lines = (item[f.name] ?? []) as { ingredient: { _ref: string }; quantity: number }[];
        return [f.name, lines.map((l): RecipeValue => ({ ingredient: l.ingredient._ref, quantity: l.quantity }))];
      }
      return [f.name, item[f.name]];
    })
  );
}

function blank(resource: Resource): Values {
  return Object.fromEntries(
    resource.fields.map((f) => [f.name, f.type === "boolean" ? ["available", "published", "active"].includes(f.name) : f.type === "date" ? dayKey() : ""])
  );
}

type Props = { base: string; name: string; resource: Resource; rowExtra?: (item: Item, reload: () => void) => ReactNode };

export default function ResourceManager({ base, name, resource, rowExtra }: Props) {
  const url = `${base}/${name}`;
  const { data, error, reload } = useApi<{ items: Item[]; options: Record<string, Option[]> }>(url);
  const [editing, setEditing] = useState<{ id?: string; values: Values } | null>(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  const cell = (item: Item, column: string): ReactNode => {
    const field = resource.fields.find((f) => f.name === column);
    const v = item[column];
    if (field?.type === "ref") return data?.options[field.to!]?.find((o) => o._id === (v as { _ref?: string })?._ref)?.name ?? "-";
    if (field?.type === "boolean") return v ? "Yes" : "No";
    if (MONEY.has(column)) return formatCurrency(v as number);
    return String(v ?? "-").slice(0, 80);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await api(editing.id ? `${url}/${editing.id}` : url, editing.id ? "PUT" : "POST", editing.values);
      toast.success("Saved");
      setEditing(null);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: Item) => {
    if (!window.confirm(`Delete this ${resource.singular}? This cannot be undone.`)) return;
    try {
      await api(`${url}/${item._id}`, "DELETE");
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (!data) return <State error={error} loading />;

  if (editing) {
    return (
      <form onSubmit={save} className="max-w-xl space-y-4">
        <h2 className="text-lg font-bold">{editing.id ? "Edit" : "New"} {resource.singular}</h2>
        {resource.fields.filter((f) => !(editing.id && f.createOnly)).map((f) => (
          <FieldInput key={f.name} field={f} options={data.options} value={editing.values[f.name]} onChange={(v) => setEditing((s) => s && { ...s, values: { ...s.values, [f.name]: v } })} />
        ))}
        <div className="flex gap-2">
          <button disabled={busy} className={primaryButton}>{busy ? "Saving..." : "Save"}</button>
          <button type="button" className={smallButton} onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </form>
    );
  }

  const q = search.toLowerCase();
  const items = data.items.filter((i) => !q || resource.columns.some((c) => String(i[c] ?? "").toLowerCase().includes(q)));
  const labels = resource.columns.map((c) => resource.fields.find((f) => f.name === c)?.label ?? c);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 justify-between">
        <input type="search" aria-label="Search" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-md border px-3 py-2 text-sm" />
        <button type="button" className={primaryButton} onClick={() => setEditing({ values: blank(resource) })}>Add {resource.singular}</button>
      </div>
      <Table
        head={[...labels, "Actions"]}
        rows={items.map((item) => [
          ...resource.columns.map((c) => cell(item, c)),
          <div key="a" className="flex flex-wrap gap-2">
            {rowExtra?.(item, reload)}
            <button type="button" className={smallButton} onClick={() => setEditing({ id: item._id, values: toForm(resource, item) })}>Edit</button>
            <button type="button" className={`${smallButton} text-red-600`} onClick={() => remove(item)}>Delete</button>
          </div>,
        ])}
      />
    </div>
  );
}
