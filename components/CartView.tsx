"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { useDishes } from "@/components/useDishes";
import { useMounted } from "@/components/useMounted";
import { formatCurrency } from "@/lib/currency";
import { sumMoney } from "@/lib/money";
import { useCart } from "@/store";

export default function CartView() {
  const mounted = useMounted();
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const { dishes, loading, error } = useDishes(items.map((i) => i.dishId));
  if (!mounted || (loading && items.length)) return <p role="status">Loading your cart...</p>;
  if (error) return <p role="alert" className="text-red-600">We could not load your cart. Please refresh.</p>;
  if (!items.length) return <EmptyState title="Your cart is empty" href="/menu" action="Browse the menu" />;

  const lines = items.map((i) => ({ ...i, dish: dishes.find((d) => d._id === i.dishId) }));
  const blocked = lines.some((l) => !l.dish?.available);
  const total = sumMoney(lines.map((l) => (l.dish?.available ? l.dish.price * l.quantity : 0)));
  const btn = "rounded-full border p-1.5 hover:border-shop_light_green";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <ul className="lg:col-span-2 space-y-3">
        {lines.map(({ dishId, quantity, dish }) => (
          <li key={dishId} className="flex gap-3 rounded-xl border bg-white p-3 items-center">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-shop_light_bg">
              {dish?.images?.[0] && <Image src={dish.images[0]} alt="" fill sizes="64px" className="object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{dish?.name ?? "No longer on the menu"}</p>
              <p className="text-sm text-shop_light_green font-semibold">{dish ? formatCurrency(dish.price) : ""}</p>
              {!dish?.available && <p className="text-xs text-red-600">Not available. Please remove it.</p>}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className={btn} aria-label="Decrease quantity" onClick={() => setQuantity(dishId, quantity - 1)}><Minus className="w-3 h-3" /></button>
              <span className="w-6 text-center text-sm font-semibold">{quantity}</span>
              <button type="button" className={btn} aria-label="Increase quantity" onClick={() => setQuantity(dishId, quantity + 1)}><Plus className="w-3 h-3" /></button>
              <button type="button" aria-label="Remove from cart" onClick={() => setQuantity(dishId, 0)} className="p-1.5 text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          </li>
        ))}
      </ul>
      <aside className="rounded-xl border bg-white p-5 h-fit space-y-3">
        <p className="flex justify-between font-bold text-lg"><span>Total</span><span>{formatCurrency(total)}</span></p>
        {blocked ? (
          <p className="text-sm text-red-600">Remove unavailable dishes to continue.</p>
        ) : (
          <Link href="/checkout" className="block text-center rounded-full bg-shop_btn_dark_green py-3 text-sm font-semibold text-white">Checkout</Link>
        )}
      </aside>
    </div>
  );
}
