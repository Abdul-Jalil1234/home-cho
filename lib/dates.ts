import { siteConfig } from "../config/site.ts";

/** Calendar day (YYYY-MM-DD) of an instant in the business time zone. */
export function dayKey(date: Date | string = new Date(), timeZone: string = siteConfig.timeZone): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(date)
  );
}

export const isDayKey = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const formatDateTime = (iso?: string): string =>
  iso
    ? new Intl.DateTimeFormat(siteConfig.currency.locale, {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: siteConfig.timeZone,
      }).format(new Date(iso))
    : "-";
