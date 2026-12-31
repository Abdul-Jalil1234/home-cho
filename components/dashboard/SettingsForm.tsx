"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";
import type { Settings } from "@/lib/types";
import { inputClass, primaryButton } from "./ui";

export default function SettingsForm({ settings, dishes }: { settings: Settings; dishes: { _id: string; name: string }[] }) {
  const [busy, setBusy] = useState(false);
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      await api("/api/admin/settings", "PUT", body);
      toast.success("Settings saved");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const text = (name: keyof Settings, label: string) => (
    <label className="block text-sm font-semibold">{label}<input name={name} defaultValue={settings[name]} className={inputClass} /></label>
  );
  return (
    <form onSubmit={save} className="max-w-md space-y-3">
      <h2 className="text-lg font-bold">Settings</h2>
      {text("bankName", "Bank name")}
      {text("accountName", "Account name")}
      {text("accountNumber", "Account number")}
      {text("pickupLocation", "Pickup location")}
      <label className="block text-sm font-semibold">
        Dish of the day
        <select name="dishOfTheDayId" defaultValue={settings.dishOfTheDayId ?? ""} className={inputClass}>
          <option value="">None</option>
          {dishes.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
      </label>
      <button disabled={busy} className={primaryButton}>Save</button>
    </form>
  );
}
