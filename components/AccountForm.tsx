"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";

export default function AccountForm({ phone, emailNotifications }: { phone: string; emailNotifications: boolean }) {
  const [busy, setBusy] = useState(false);
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await api("/api/account", "PATCH", { phone: form.get("phone"), emailNotifications: form.get("emails") === "on" });
      toast.success("Saved");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={save} className="space-y-3 text-sm">
      <label className="block font-semibold">Phone<input name="phone" type="tel" maxLength={30} defaultValue={phone} className="mt-1 w-full rounded-md border px-3 py-2 font-normal" /></label>
      <label className="flex gap-2"><input name="emails" type="checkbox" defaultChecked={emailNotifications} /> Email me order updates</label>
      <button disabled={busy} className="rounded-md bg-shop_btn_dark_green px-4 py-2 font-semibold text-white disabled:opacity-60">Save details</button>
    </form>
  );
}
