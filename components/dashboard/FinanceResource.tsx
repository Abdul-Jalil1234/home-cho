"use client";

import { FINANCE_RESOURCES } from "@/lib/fields";
import ResourceManager from "./ResourceManager";

export default function FinanceResource({ name }: { name: string }) {
  return (
    <ResourceManager
      key={name}
      base="/api/finance"
      name={name}
      resource={FINANCE_RESOURCES[name]}
      rowExtra={
        name === "ingredients"
          ? (item) =>
              Number(item.quantity) <= Number(item.lowStockLevel) ? (
                <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold text-red-700">Low stock</span>
              ) : null
          : undefined
      }
    />
  );
}
