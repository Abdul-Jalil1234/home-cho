import { Table } from "@/components/dashboard/ui";
import { requireAdminPage } from "@/lib/adminAuth";
import { formatCurrency } from "@/lib/currency";
import { db } from "@/lib/db";
import { sumMoney } from "@/lib/money";

type Row = { _id: string; name?: string; email?: string; phone?: string; points?: number; orders: { total: number; paymentStatus: string }[] };

export default async function Customers() {
  await requireAdminPage();
  const customers = await db().fetch<Row[]>(
    `*[_type == "customer"] | order(name asc)[0...500]{_id, name, email, phone, points,
      "orders": *[_type == "order" && clerkUserId == ^.clerkUserId]{total, paymentStatus}}`
  );
  return (
    <Table
      empty="No customers yet."
      head={["Name", "Contact", "Orders", "Paid", "Points"]}
      rows={customers.map((c) => [
        c.name ?? "-",
        <span key="c">{c.email}<br />{c.phone}</span>,
        c.orders.length,
        formatCurrency(sumMoney(c.orders.filter((o) => o.paymentStatus === "paid").map((o) => o.total))),
        c.points ?? 0,
      ])}
    />
  );
}
