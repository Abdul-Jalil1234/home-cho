"use client";

import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/store";
import { useMounted } from "@/components/useMounted";

export function OrderButton({ dishId, available, label = "Order", className = "" }: { dishId: string; available: boolean; label?: string; className?: string }) {
  const add = useCart((s) => s.add);
  return (
    <button
      type="button"
      disabled={!available}
      onClick={() => {
        add(dishId);
        toast.success("Added to your cart");
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-shop_btn_dark_green px-4 py-2 text-sm font-semibold text-white hover:bg-shop_light_green hoverEffect disabled:bg-gray-300 disabled:cursor-not-allowed ${className}`}
    >
      <ShoppingBag className="w-4 h-4" />
      {available ? label : "Sold out"}
    </button>
  );
}

export function WishButton({ dishId, name, className = "" }: { dishId: string; name: string; className?: string }) {
  const mounted = useMounted();
  const toggle = useCart((s) => s.toggleWish);
  const active = useCart((s) => s.wishlist.includes(dishId)) && mounted;
  return (
    <button
      type="button"
      onClick={() => toggle(dishId)}
      aria-pressed={active}
      aria-label={`${active ? "Remove" : "Add"} ${name} ${active ? "from" : "to"} wishlist`}
      className={`rounded-full border bg-white p-2 hover:border-shop_light_green hoverEffect ${className}`}
    >
      <Heart className={`w-4 h-4 ${active ? "fill-shop_light_green text-shop_light_green" : "text-gray-500"}`} />
    </button>
  );
}
