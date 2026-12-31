import { notFound, redirect } from "next/navigation";
import Container from "@/components/Container";
import OrderActions from "@/components/OrderActions";
import OrderTimeline from "@/components/OrderTimeline";
import StatusBadge from "@/components/StatusBadge";
import { getViewer } from "@/lib/adminAuth";
import { formatCurrency } from "@/lib/currency";
import { formatDateTime } from "@/lib/dates";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/queries";
import { METHOD_LABEL } from "@/lib/status";
import type { Order } from "@/lib/types";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");
  const { id } = await params;
  // The user ID is part of the query: customers can only ever read their own orders.
  const order = await db().fetch<Order | null>(`*[_type == "order" && _id == $id && clerkUserId == $userId][0]`, { id, userId: viewer.userId });
  if (!order) notFound();
  const { placed } = await searchParams;
  const settings = await getSettings();
  return (
    <Container className="py-8 max-w-3xl space-y-6">
      {placed && (
        <div role="status" className="rounded-xl bg-green-50 border border-green-200 p-4">
          <p className="font-bold text-green-800">Thank you, your order is placed.</p>
          <p className="text-sm">We will notify you as it progresses. {settings.pickupLocation}.</p>
        </div>
      )}
      <div>
        <h1 className="text-2xl font-bold text-shop_dark_green">Order {order.orderNumber}</h1>
        <p className="text-sm text-light-color">{formatDateTime(order.placedAt)}</p>
        <div className="mt-2 flex gap-2"><StatusBadge value={order.status} /><StatusBadge value={order.paymentStatus} /></div>
      </div>
      {order.method === "bank_transfer" && order.paymentStatus === "unpaid" && (
        <div className="rounded-xl bg-shop_light_pink p-4 text-sm space-y-1">
          <p className="font-bold">Pay by bank transfer</p>
          <p>{settings.bankName} - {settings.accountName} - {settings.accountNumber}</p>
          <p>Reference: <strong>{order.orderNumber}</strong></p>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-xl border bg-white p-4"><OrderTimeline order={order} /></section>
        <section className="rounded-xl border bg-white p-4 text-sm space-y-2">
          {order.items.map((i) => (
            <p key={i.dishId} className="flex justify-between gap-2"><span>{i.quantity} x {i.name}</span><span>{formatCurrency(i.lineTotal)}</span></p>
          ))}
          <p className="flex justify-between border-t pt-2 font-bold"><span>Total</span><span>{formatCurrency(order.total)}</span></p>
          <p className="text-light-color">{METHOD_LABEL[order.method]}{order.transferReference ? ` (ref ${order.transferReference})` : ""}</p>
        </section>
      </div>
      <OrderActions orderId={order._id} items={order.items} canCancel={order.status === "placed" && order.paymentStatus === "unpaid"} />
    </Container>
  );
}
