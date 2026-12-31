"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import EmptyState from "@/components/EmptyState";
import { useDishes } from "@/components/useDishes";
import { useMounted } from "@/components/useMounted";
import { api } from "@/lib/client-api";
import { formatCurrency } from "@/lib/currency";
import { sumMoney } from "@/lib/money";
import type { PaymentMethod, Settings } from "@/lib/types";
import { useCart } from "@/store";

const input = "mt-1 w-full rounded-md border px-3 py-2 text-sm font-normal";

export default function CheckoutForm({ settings, phone }: { settings: Settings; phone?: string }) {
  const mounted = useMounted();
  const router = useRouter();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const { dishes, loading, error } = useDishes(items.map((i) => i.dishId));
  const [method, setMethod] = useState<PaymentMethod>("in_person");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (done) return <p role="status">Order placed. Opening your confirmation...</p>;
  if (!mounted || (loading && items.length)) return <p role="status">Loading...</p>;
  if (error) return <p role="alert" className="text-red-600">We could not load your cart. Please refresh.</p>;
  if (!items.length) return <EmptyState title="Your cart is empty" href="/menu" action="Browse the menu" />;

  const lines = items.map((i) => ({ ...i, dish: dishes.find((d) => d._id === i.dishId) }));
  const total = sumMoney(lines.map((l) => (l.dish ? l.dish.price * l.quantity : 0)));
  const hasBank = !!settings.accountNumber;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const order = await api<{ id: string }>("/api/orders", "POST", {
        items, method, phone: form.get("phone"), note: form.get("note"), transferReference: form.get("transferReference"),
      });
      setDone(true);
      clear();
      router.push(`/account/orders/${order.id}?placed=1`);
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        <label className="block text-sm font-semibold">Phone (so we can reach you)<input name="phone" type="tel" maxLength={30} defaultValue={phone} className={input} /></label>
        <label className="block text-sm font-semibold">Note for the kitchen<textarea name="note" maxLength={300} rows={3} className={input} /></label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold mb-2">Payment</legend>
          {([["in_person", "Pay in person"], ["bank_transfer", "Bank transfer"]] as const).map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 rounded-lg border bg-white p-3 text-sm">
              <input type="radio" name="method" checked={method === value} onChange={() => setMethod(value)} disabled={value === "bank_transfer" && !hasBank} />
              {label}
              {value === "bank_transfer" && !hasBank && <span className="text-light-color">(not available yet)</span>}
            </label>
          ))}
        </fieldset>
        {method === "bank_transfer" && (
          <div className="rounded-lg bg-shop_light_pink p-4 space-y-2 text-sm">
            <p><strong>Bank:</strong> {settings.bankName}</p>
            <p><strong>Account name:</strong> {settings.accountName}</p>
            <p><strong>Account number:</strong> {settings.accountNumber}</p>
            <p>Use your order number as the payment reference. You will see it on the next screen.</p>
            <label className="block font-semibold">Your transfer reference (optional)<input name="transferReference" maxLength={60} className={input} /></label>
          </div>
        )}
        <p className="text-sm text-light-color"><strong>Pickup:</strong> {settings.pickupLocation}</p>
      </div>
      <aside className="rounded-xl border bg-white p-5 h-fit space-y-3 text-sm">
        {lines.map((l) => (
          <p key={l.dishId} className="flex justify-between gap-2">
            <span>{l.quantity} x {l.dish?.name ?? "Unavailable"}</span>
            <span>{formatCurrency((l.dish?.price ?? 0) * l.quantity)}</span>
          </p>
        ))}
        <p className="flex justify-between border-t pt-3 font-bold text-lg"><span>Total</span><span>{formatCurrency(total)}</span></p>
        <button disabled={busy} className="w-full rounded-full bg-shop_btn_dark_green py-3 font-semibold text-white disabled:opacity-60">
          {busy ? "Placing order..." : "Place order"}
        </button>
      </aside>
    </form>
  );
}
