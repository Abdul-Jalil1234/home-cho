import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AccountForm from "@/components/AccountForm";
import Container from "@/components/Container";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import { getViewer } from "@/lib/adminAuth";
import { formatCurrency } from "@/lib/currency";
import { formatDateTime } from "@/lib/dates";
import { db } from "@/lib/db";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in?redirectTo=/account");
  const [orders, customer] = await Promise.all([
    db().fetch<Order[]>(`*[_type == "order" && clerkUserId == $id] | order(placedAt desc)[0...100]`, { id: viewer.userId }),
    db().fetch<{ phone?: string; emailNotifications?: boolean; points?: number } | null>(`*[_type == "customer" && clerkUserId == $id][0]`, { id: viewer.userId }),
  ]);
  return (
    <Container className="py-8 space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Hello, {viewer.name}</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 space-y-3">
          <h2 className="text-xl font-bold">Order history</h2>
          {orders.length === 0 && <EmptyState title="No orders yet" href="/menu" action="Browse the menu" />}
          {orders.map((o) => (
            <Link key={o._id} href={`/account/orders/${o._id}`} className="flex flex-wrap justify-between gap-2 rounded-xl border bg-white p-4 hover:border-shop_light_green">
              <span><strong>{o.orderNumber}</strong><br /><span className="text-xs text-light-color">{formatDateTime(o.placedAt)}</span></span>
              <span className="flex items-center gap-2"><StatusBadge value={o.status} /><StatusBadge value={o.paymentStatus} /><strong>{formatCurrency(o.total)}</strong></span>
            </Link>
          ))}
        </section>
        <aside className="space-y-4">
          <div className="rounded-xl bg-shop_light_pink p-4"><p className="text-sm">Reward points</p><p className="text-3xl font-bold text-shop_light_green">{customer?.points ?? 0}</p></div>
          <div className="rounded-xl border bg-white p-4 space-y-3">
            <h2 className="font-bold">Saved details</h2>
            <p className="text-sm text-light-color">{viewer.email}</p>
            <AccountForm phone={customer?.phone ?? ""} emailNotifications={customer?.emailNotifications !== false} />
          </div>
          <Link href="/account/notifications" className="block text-sm font-semibold text-shop_light_green">View notifications</Link>
        </aside>
      </div>
    </Container>
  );
}
