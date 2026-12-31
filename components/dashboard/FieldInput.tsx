"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";
import type { Field } from "@/lib/fields";
import { inputClass, smallButton } from "./ui";

export type Option = { _id: string; name: string; unit?: string; costPerUnit?: number };
export type RecipeValue = { ingredient: string; quantity: number | string };

const CDN = `https://cdn.sanity.io`;
const project = () => `${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}`;
const imageUrl = (id: string) => `${CDN}/images/${project()}/${id.replace(/^image-/, "").replace(/-(\w+)$/, ".$1")}?w=120&h=120&fit=crop`;

function Upload({ accept, onDone }: { accept: string; onDone: (id: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <input
      type="file"
      accept={accept}
      disabled={busy}
      className="mt-1 block text-xs"
      onChange={async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (file.size > 4 * 1024 * 1024) return void toast.error("File is larger than 4 MB.");
        const body = new FormData();
        body.set("file", file);
        setBusy(true);
        try {
          onDone((await api<{ id: string }>("/api/admin/upload", "POST", body)).id);
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}

type Props = { field: Field; value: unknown; onChange: (v: unknown) => void; options: Record<string, Option[]> };

export default function FieldInput({ field, value, onChange, options }: Props) {
  const { type, label, required, help } = field;
  const text = value === undefined || value === null ? "" : String(value);
  const wrap = (control: React.ReactNode) => (
    <label className="block text-sm font-semibold">
      {label}{required && " *"}
      {control}
      {help && <span className="block text-xs font-normal text-light-color">{help}</span>}
    </label>
  );

  if (type === "boolean") {
    return <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
  }
  if (type === "textarea") return wrap(<textarea rows={field.name === "body" ? 10 : 3} className={inputClass} value={text} maxLength={field.max} onChange={(e) => onChange(e.target.value)} />);
  if (type === "list") {
    const list = Array.isArray(value) ? (value as string[]) : [];
    return wrap(<textarea rows={3} className={inputClass} value={list.join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} />);
  }
  if (type === "select" || type === "ref") {
    const choices: [string, string][] = type === "ref" ? (options[field.to!] ?? []).map((o) => [o._id, o.name]) : (field.options ?? []).map((o) => [o, o]);
    return wrap(
      <select className={inputClass} value={text} required={required} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose...</option>
        {choices.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    );
  }
  if (type === "images" || type === "image") {
    const ids = type === "image" ? (text ? [text] : []) : Array.isArray(value) ? (value as string[]) : [];
    return (
      <fieldset className="text-sm">
        <legend className="font-semibold">{label}</legend>
        <div className="flex flex-wrap gap-2">
          {ids.map((id) => (
            <span key={id} className="text-center">
              <img src={imageUrl(id)} alt="Uploaded photo" width={60} height={60} className="rounded-md" />
              <button type="button" className="text-xs text-red-600" onClick={() => onChange(type === "image" ? "" : ids.filter((x) => x !== id))}>Remove</button>
            </span>
          ))}
        </div>
        <Upload accept="image/jpeg,image/png,image/webp" onDone={(id) => onChange(type === "image" ? id : [...ids, id])} />
        {help && <p className="text-xs text-light-color">{help}</p>}
      </fieldset>
    );
  }
  if (type === "video") {
    return (
      <fieldset className="text-sm">
        <legend className="font-semibold">{label}</legend>
        {text && <p>Video added <button type="button" className="text-xs text-red-600" onClick={() => onChange("")}>Remove</button></p>}
        <Upload accept="video/mp4,video/webm" onDone={onChange} />
        {help && <p className="text-xs text-light-color">{help}</p>}
      </fieldset>
    );
  }
  if (type === "recipe") {
    const lines = Array.isArray(value) ? (value as RecipeValue[]) : [];
    const list = options.ingredient ?? [];
    const set = (i: number, patch: Partial<RecipeValue>) => onChange(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
    const cost = lines.reduce((t, l) => t + (Number(l.quantity) || 0) * (list.find((o) => o._id === l.ingredient)?.costPerUnit ?? 0), 0);
    return (
      <fieldset className="text-sm space-y-2">
        <legend className="font-semibold">{label}</legend>
        {lines.map((line, i) => (
          <div key={i} className="flex gap-2 items-center">
            <select aria-label="Ingredient" className={inputClass} value={line.ingredient} onChange={(e) => set(i, { ingredient: e.target.value })}>
              <option value="">Ingredient...</option>
              {list.map((o) => <option key={o._id} value={o._id}>{o.name} ({o.unit})</option>)}
            </select>
            <input aria-label="Quantity" type="number" min="0" step="any" className={inputClass} value={line.quantity} onChange={(e) => set(i, { quantity: e.target.value })} />
            <button type="button" className={smallButton} onClick={() => onChange(lines.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className={smallButton} onClick={() => onChange([...lines, { ingredient: "", quantity: "" }])}>Add ingredient</button>
        {cost > 0 && <p className="text-light-color">Estimated cost: {cost.toFixed(2)}</p>}
      </fieldset>
    );
  }
  return wrap(
    <input
      type={type === "number" ? "number" : type === "date" ? "date" : "text"}
      step={type === "number" ? "any" : undefined}
      min={type === "number" ? field.min : undefined}
      className={inputClass}
      value={text}
      required={required}
      maxLength={type === "text" ? field.max : undefined}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
