"use client";

import { useState } from "react";
import { toast } from "sonner";
import StatusBadge from "@/components/StatusBadge";
import { api } from "@/lib/client-api";
import { formatCurrency } from "@/lib/currency";
import { formatDateTime } from "@/lib/dates";
import { METHOD_LABEL, NEXT_STATUSES, STATUS_LABEL } from "@/lib/status";
import type { Order } from "@/lib/types";
import { smallButton, State, Table } from "./ui";
import { useApi } from "./useApi";

export default function OrdersManager() {
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { data, error, reload } = useApi<{ orders: Order[] }>(`/api/admin/orders?${new URLSearchParams({ status, payment, q })}`);

  const act = async (order: Order, body: { action: string; status?: string }, ask?: string) => {
    if (ask && !window.confirm(ask)) return;
    setBusy(true);
    try {
      await api(`/api/admin/orders/${order._id}`, "POST", body);
      toast.success("Updated");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const select = "rounded-md border px-3 py-2 text-sm";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label="Search orders" placeholder="Order, name or reference" value={q} onChange={(e) => setQ(e.target.value)} className={select} />
        <select aria-label="Filter by progress" className={select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All progress</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select aria-label="Filter by payment" className={select} value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option value="">All payments</option>
          {["unpaid", "paid", "refunded", "cancelled"].map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <button type="button" className={smallButton} onClick={reload}>Refresh</button>
      </div>
      {!data ? <State error={error} loading /> : (
        <Table
          empty="No orders match."
          head={["Order", "Customer", "Total", "Status", "Actions"]}
          rows={data.orders.map((o) => [
            <div key="o">
              <button type="button" aria-expanded={open === o._id} onClick={() => setOpen(open === o._id ? null : o._id)} className="font-semibold text-shop_light_green">{o.orderNumber}</button>
              <p className="text-xs text-light-color">{formatDateTime(o.placedAt)}{o.walkIn ? " - walk-in" : ""}</p>
              {open === o._id && (
                <div className="mt-2 text-xs space-y-1">
                  {o.items.map((i) => <p key={i.dishId}>{i.quantity} x {i.name} ({formatCurrency(i.lineTotal)})</p>)}
                  {o.note && <p><strong>Note:</strong> {o.note}</p>}
                  <p><strong>Payment:</strong> {METHOD_LABEL[o.method]} {o.transferReference && `(ref ${o.transferReference})`}</p>
                  {o.paidBy && <p>Confirmed by {o.paidBy}, {formatDateTime(o.paidAt)}</p>}
                </div>
              )}
            </div>,
            <div key="c">{o.customerName}<p className="text-xs text-light-color">{o.phone}<br />{o.email}</p></div>,
            formatCurrency(o.total),
            <div key="s" className="flex flex-col gap-1 items-start"><StatusBadge value={o.status} /><StatusBadge value={o.paymentStatus} /></div>,
            <div key="a" className="flex flex-wrap gap-1">
              {o.paymentStatus === "unpaid" && o.status !== "cancelled" && (
                <button type="button" disabled={busy} className={`${smallButton} bg-green-600 text-white`} onClick={() => act(o, { action: "confirm" }, `Confirm payment of ${formatCurrency(o.total)} for ${o.orderNumber}?`)}>Confirm payment</button>
              )}
              {NEXT_STATUSES[o.status].map((s) => (
                <button key={s} type="button" disabled={busy} className={`${smallButton} ${s === "cancelled" ? "text-red-600" : ""}`}
                  onClick={() => act(o, { action: "status", status: s }, s === "cancelled" ? `Cancel ${o.orderNumber}?${o.paymentStatus === "paid" ? " A refund will be recorded." : ""}` : undefined)}>
                  {s === "cancelled" ? "Cancel" : STATUS_LABEL[s]}
                </button>
              ))}
              {o.paymentStatus === "paid" && (
                <button type="button" disabled={busy} className={smallButton} onClick={() => act(o, { action: "refund" }, `Record a refund of ${formatCurrency(o.total)}?`)}>Refund</button>
              )}
            </div>,
          ])}
        />
      )}
    </div>
  );
}
