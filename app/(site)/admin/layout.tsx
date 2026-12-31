import type { ReactNode } from "react";
import type { Metadata } from "next";
import Shell from "@/components/dashboard/Shell";
import { requireAdminPage } from "@/lib/adminAuth";

export const metadata: Metadata = { title: "Store admin", robots: { index: false } };

const LINKS: [string, string][] = [
  ["/admin", "Overview"], ["/admin/orders", "Orders"], ["/admin/dishes", "Dishes"], ["/admin/categories", "Categories"],
  ["/admin/blog", "Blog"], ["/admin/banners", "Banners"], ["/admin/customers", "Customers"], ["/admin/settings", "Settings"],
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminPage();
  return <Shell title="Store admin" links={LINKS}>{children}</Shell>;
}
