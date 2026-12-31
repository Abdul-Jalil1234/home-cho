import "server-only";
import { db } from "./db";
import { AppError } from "./http";
import { round2, sumMoney } from "./money";
import { NEXT_STATUSES } from "./status";
import { notifyCustomer, notifyOwner } from "./notify";
import { formatCurrency } from "./currency";
import { siteConfig } from "@/config/site";
import { dayKey } from "./dates";
import type { Order, OrderLine, OrderStatus, PaymentMethod } from "./types";

export type RequestedItem = { dishId: string; quantity: number };

export function parseItems(value: unknown): RequestedItem[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) throw new AppError("Your order has no valid items.");
  const merged = new Map<string, number>();
  for (const item of value as { dishId?: unknown; quantity?: unknown }[]) {
    const { dishId, quantity } = item ?? {};
    if (typeof dishId !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(dishId)) throw new AppError("Invalid dish.");
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) throw new AppError("Invalid quantity.");
    merged.set(dishId, (merged.get(dishId) ?? 0) + quantity);
  }
  if ([...merged.values()].some((q) => q > 99)) throw new AppError("Quantity is too large.");
  return [...merged].map(([dishId, quantity]) => ({ dishId, quantity }));
}

/** Prices always come from Sanity, never from the browser. */
async function priceItems(items: RequestedItem[], walkIn: boolean): Promise<{ lines: OrderLine[]; total: number }> {
  const dishes = await db().fetch<{ _id: string; name: string; price: number; available?: boolean }[]>(
    `*[_type == "dish" && _id in $ids]{_id, name, price, available}`,
    { ids: items.map((i) => i.dishId) }
  );
  const lines = items.map(({ dishId, quantity }) => {
    const dish = dishes.find((d) => d._id === dishId);
    if (!dish || typeof dish.price !== "number") throw new AppError("A dish in your order is no longer on the menu.", 409);
    if (!walkIn && dish.available === false) throw new AppError(`${dish.name} is sold out.`, 409);
    return { _key: crypto.randomUUID(), _type: "orderLine", dishId, name: dish.name, quantity, unitPrice: round2(dish.price), lineTotal: round2(dish.price * quantity) };
  });
  return { lines, total: sumMoney(lines.map((l) => l.lineTotal)) };
}

const entry = (status: string, by: string) => ({ _key: crypto.randomUUID(), _type: "historyEntry", status, at: new Date().toISOString(), by });
const link = (id: string) => `/account/orders/${id}`;
const points = (total: number) => (siteConfig.pointsPerAmount > 0 ? Math.floor(total / siteConfig.pointsPerAmount) : 0);
const customerDoc = (clerkUserId: string) => `private.customer.${clerkUserId}`;

export type NewOrder = {
  items: RequestedItem[];
  method: PaymentMethod;
  customerName: string;
  clerkUserId?: string;
  email?: string;
  phone?: string;
  note?: string;
  transferReference?: string;
  walkIn?: boolean;
  paid?: boolean;
  /** Walk-in only: the amount actually charged, if it differs from the menu total. */
  amount?: number;
  by: string;
};

export async function createOrder(input: NewOrder): Promise<{ id: string; orderNumber: string }> {
  const priced = await priceItems(input.items, !!input.walkIn);
  const { lines } = priced;
  const total = input.walkIn && input.amount !== undefined ? round2(input.amount) : priced.total;
  const uuid = crypto.randomUUID();
  const id = `private.order.${uuid}`;
  const now = new Date().toISOString();
  const orderNumber = `HC-${dayKey().replaceAll("-", "").slice(2)}-${uuid.slice(0, 6).toUpperCase()}`;
  const status: OrderStatus = input.walkIn ? "completed" : "placed";
  const paidFields: { paidBy?: string; paidAt?: string } = input.paid ? { paidBy: input.by, paidAt: now } : {};

  await db()
    .transaction()
    .create({
      _id: id, _type: "order", orderNumber, clerkUserId: input.clerkUserId, customerName: input.customerName, email: input.email,
      phone: input.phone, note: input.note, items: lines, total, method: input.method, transferReference: input.transferReference,
      status, paymentStatus: input.paid ? "paid" : "unpaid", walkIn: !!input.walkIn, placedAt: now, history: [entry(status, input.by)], ...paidFields,
    })
    .create({
      _id: `private.payment.${uuid}`, _type: "payment", order: { _type: "reference", _ref: id, _weak: true }, orderNumber,
      method: input.method, amount: total, status: input.paid ? "paid" : "unpaid", createdAt: now, reference: input.transferReference,
      ...(input.paid ? { confirmedAt: now, confirmedBy: input.by } : {}),
    })
    .commit();

  if (!input.walkIn) {
    notifyCustomer(input.clerkUserId, input.email, {
      title: "Order placed",
      message: `We received order ${orderNumber} for ${formatCurrency(total)}. It is not marked as paid yet.`,
      link: link(id),
    });
    notifyOwner({
      title: "New order",
      message: `${orderNumber} from ${input.customerName}: ${lines.map((l) => `${l.quantity} x ${l.name}`).join(", ")}. Total ${formatCurrency(total)}.`,
      link: "/admin/orders",
    });
  }
  return { id, orderNumber };
}

export async function getOrder(id: string): Promise<Order> {
  const order = await db().fetch<Order | null>(`*[_type == "order" && _id == $id][0]`, { id });
  if (!order) throw new AppError("Order not found.", 404);
  return order;
}

const paymentId = (orderId: string) => orderId.replace("private.order.", "private.payment.");

export async function confirmPayment(orderId: string, by: string): Promise<void> {
  const order = await getOrder(orderId);
  if (order.status === "cancelled") throw new AppError("A cancelled order cannot be paid.", 409);
  if (order.paymentStatus !== "unpaid") throw new AppError("This order is not awaiting payment.", 409);
  const now = new Date().toISOString();
  const earned = order.clerkUserId ? points(order.total) : 0;
  const tx = db()
    .transaction()
    .patch(order._id, (p) =>
      p.ifRevisionId(order._rev).set({ paymentStatus: "paid", paidBy: by, paidAt: now, pointsAwarded: earned })
        .setIfMissing({ history: [] }).append("history", [entry("payment confirmed", by)])
    )
    .patch(paymentId(order._id), (p) => p.set({ status: "paid", confirmedAt: now, confirmedBy: by }));
  if (earned) {
    tx.createIfNotExists({ _id: customerDoc(order.clerkUserId!), _type: "customer", clerkUserId: order.clerkUserId, email: order.email });
    tx.patch(customerDoc(order.clerkUserId!), (p) => p.setIfMissing({ points: 0 }).inc({ points: earned }));
  }
  await tx.commit();
  notifyCustomer(order.clerkUserId, order.email, {
    title: "Payment confirmed",
    message: `We received your payment of ${formatCurrency(order.total)} for order ${order.orderNumber}.`,
    link: link(order._id),
  });
}

/**
 * Money returned is recorded as a negative sale dated today, so past days stay unchanged.
 * Cancelling a paid order refunds it in the same transaction.
 */
async function change(order: Order, by: string, next: OrderStatus | null, refund: boolean): Promise<void> {
  const now = new Date().toISOString();
  const set: Record<string, unknown> = next ? { status: next } : {};
  const tx = db().transaction();
  if (refund) {
    set.paymentStatus = "refunded";
    tx.create({
      _id: paymentId(order._id).replace("private.payment.", "private.refund."), _type: "payment",
      order: { _type: "reference", _ref: order._id, _weak: true }, orderNumber: order.orderNumber, method: order.method,
      amount: -order.total, status: "paid", createdAt: now, confirmedAt: now, confirmedBy: by,
    });
    const earned = (order as Order & { pointsAwarded?: number }).pointsAwarded;
    if (earned && order.clerkUserId) tx.patch(customerDoc(order.clerkUserId), (p) => p.dec({ points: earned }));
  } else if (next === "cancelled") {
    set.paymentStatus = "cancelled";
    tx.patch(paymentId(order._id), (p) => p.set({ status: "cancelled" }));
  }
  tx.patch(order._id, (p) =>
    p.ifRevisionId(order._rev).set(set).setIfMissing({ history: [] }).append("history", [entry(next ?? "refunded", by)])
  );
  await tx.commit();
}

const STATUS_MESSAGE: Partial<Record<OrderStatus, [string, string]>> = {
  preparing: ["Preparing your order", "is being prepared."],
  ready: ["Order ready", "is ready to collect."],
  completed: ["Order completed", "is complete. Enjoy your meal!"],
  cancelled: ["Order cancelled", "was cancelled."],
};

export async function setStatus(orderId: string, next: OrderStatus, by: string): Promise<void> {
  const order = await getOrder(orderId);
  // An unpaid walk-in entered by mistake can be voided even though it is already served.
  const voiding = next === "cancelled" && order.walkIn && order.paymentStatus === "unpaid" && order.status !== "cancelled";
  if (!voiding && !NEXT_STATUSES[order.status].includes(next)) throw new AppError(`Cannot change from ${order.status} to ${next}.`, 409);
  const refund = next === "cancelled" && order.paymentStatus === "paid";
  await change(order, by, next, refund);
  const [title, text] = STATUS_MESSAGE[next]!;
  notifyCustomer(order.clerkUserId, order.email, {
    title,
    message: `Your order ${order.orderNumber} ${text}${refund ? ` Your payment of ${formatCurrency(order.total)} is recorded as refunded.` : ""}`,
    link: link(order._id),
  });
}

export async function refundOrder(orderId: string, by: string): Promise<void> {
  const order = await getOrder(orderId);
  if (order.paymentStatus !== "paid") throw new AppError("Only a paid order can be refunded.", 409);
  await change(order, by, null, true);
  notifyCustomer(order.clerkUserId, order.email, {
    title: "Refund recorded",
    message: `A refund of ${formatCurrency(order.total)} was recorded for order ${order.orderNumber}.`,
    link: link(order._id),
  });
}

/** A customer may cancel only their own order while it is placed and unpaid. */
export async function cancelByCustomer(orderId: string, userId: string): Promise<void> {
  const order = await getOrder(orderId);
  if (order.clerkUserId !== userId) throw new AppError("Order not found.", 404);
  if (order.status !== "placed" || order.paymentStatus !== "unpaid") throw new AppError("This order can no longer be cancelled.", 409);
  await change(order, "customer", "cancelled", false);
  notifyCustomer(userId, order.email, { title: "Order cancelled", message: `Your order ${order.orderNumber} was cancelled.`, link: link(order._id) });
  notifyOwner({ title: "Order cancelled by customer", message: `${order.orderNumber} was cancelled.`, link: "/admin/orders" });
}
