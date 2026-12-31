"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Category } from "@/lib/types";

const field = "w-full rounded-md border bg-white px-3 py-2 text-sm";

/** Every filter lives in the URL, so a filtered menu can be shared and survives reload. */
export default function MenuFilters({ categories }: { categories: Category[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };

  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => set("q", q), 350);
    return () => clearTimeout(t);
  }, [q]);

  const select = (key: string, label: string, options: [string, string][]) => (
    <label className="text-xs font-semibold text-light-color">
      {label}
      <select className={field} value={params.get(key) ?? ""} onChange={(e) => set(key, e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );

  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} aria-busy={pending} className="grid grid-cols-2 lg:grid-cols-6 gap-3">
      <label className="col-span-2 lg:col-span-1 text-xs font-semibold text-light-color">
        Search
        <input type="search" className={field} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes" />
      </label>
      {select("category", "Category", [["", "All"], ...categories.map((c) => [c.slug, c.name] as [string, string])])}
      <label className="text-xs font-semibold text-light-color">
        Min price
        <input type="number" min="0" className={field} defaultValue={params.get("min") ?? ""} onBlur={(e) => set("min", e.target.value)} />
      </label>
      <label className="text-xs font-semibold text-light-color">
        Max price
        <input type="number" min="0" className={field} defaultValue={params.get("max") ?? ""} onBlur={(e) => set("max", e.target.value)} />
      </label>
      {select("availability", "Availability", [["", "All"], ["available", "Available"], ["soldout", "Sold out"]])}
      {select("sort", "Sort by", [["", "Name"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["featured", "Featured"]])}
    </form>
  );
}
