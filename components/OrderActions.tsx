"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/client-api";
import { useCart } from "@/store";
import type { OrderLine } from "@/lib/types";

export default function OrderActions({ orderId, items, canCancel }: { orderId: string; items: OrderLine[]; canCancel: boolean }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const [busy, setBusy] = useState(false);

  const reorder = () => {
    items.forEach((i) => add(i.dishId, i.quantity));
    router.push("/cart");
  };
  const cancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    setBusy(true);
    try {
      await api(`/api/orders/${orderId}/cancel`, "POST");
      toast.success("Order cancelled");
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex gap-3">
      <button type="button" onClick={reorder} className="rounded-full bg-shop_btn_dark_green px-5 py-2 text-sm font-semibold text-white">Order again</button>
      {canCancel && (
        <button type="button" onClick={cancel} disabled={busy} className="rounded-full border border-red-600 px-5 py-2 text-sm font-semibold text-red-600">
          Cancel order
        </button>
      )}
    </div>
  );
}
