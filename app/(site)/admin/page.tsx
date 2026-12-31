import Link from "next/link";
import { Stat } from "@/components/dashboard/ui";
import { requireAdminPage } from "@/lib/adminAuth";
import { formatCurrency } from "@/lib/currency";
import { dayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { sumMoney } from "@/lib/money";

export default async function Overview() {
  await requireAdminPage();
  const data = await db().fetch<{ open: number; unpaid: number; soldOut: number; recent: { placedAt: string; total: number; status: string }[] }>(
    `{
      "open": count(*[_type == "order" && status in ["placed", "preparing", "ready"]]),
      "unpaid": count(*[_type == "order" && paymentStatus == "unpaid" && status != "cancelled"]),
      "soldOut": count(*[_type == "dish" && available == false]),
      "recent": *[_type == "order" && placedAt > $since]{placedAt, total, status}
    }`,
    { since: new Date(Date.now() - 2 * 86_400_000).toISOString() }
  );
  const today = data.recent.filter((o) => dayKey(o.placedAt) === dayKey() && o.status !== "cancelled");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Orders today" value={today.length} />
        <Stat label="Ordered today" value={formatCurrency(sumMoney(today.map((o) => o.total)))} />
        <Stat label="Orders in progress" value={data.open} />
        <Stat label="Awaiting payment" value={data.unpaid} />
      </div>
      <p className="text-sm text-light-color">{data.soldOut} dish(es) marked sold out.</p>
      <div className="flex gap-4 text-sm font-semibold text-shop_light_green">
        <Link href="/admin/orders">Manage orders</Link>
        <Link href="/finance">Profit and stock</Link>
        <a href="/api/admin/qr" target="_blank" rel="noreferrer">Menu QR code</a>
      </div>
    </div>
  );
}
