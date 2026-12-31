import type { ReactNode } from "react";

export const inputClass = "mt-1 w-full rounded-md border px-3 py-2 text-sm font-normal bg-white";
export const primaryButton = "rounded-md bg-shop_btn_dark_green px-4 py-2 text-sm font-semibold text-white disabled:opacity-60";
export const smallButton = "rounded-md border px-3 py-1 text-xs font-semibold hover:border-shop_light_green disabled:opacity-50";

export function State({ error, loading }: { error?: string; loading: boolean }) {
  if (error) return <p role="alert" className="py-6 text-red-600">{error}</p>;
  if (loading) return <p role="status" className="py-6 text-light-color">Loading...</p>;
  return null;
}

export function Table({ head, rows, empty = "Nothing here yet." }: { head: string[]; rows: ReactNode[][]; empty?: string }) {
  if (!rows.length) return <p className="py-6 text-center text-light-color">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase text-light-color">
            {head.map((h) => <th key={h} scope="col" className="py-2 pr-4">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b last:border-0 align-top">
              {row.map((cell, j) => <td key={j} className="py-2 pr-4">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: "bad" }) {
  return (
    <div className="rounded-xl border p-4">
      <p className="text-xs uppercase text-light-color">{label}</p>
      <p className={`text-2xl font-bold ${tone === "bad" ? "text-red-600" : "text-shop_dark_green"}`}>{value}</p>
    </div>
  );
}
