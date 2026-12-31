import type { ReactNode } from "react";
import type { Metadata } from "next";
import Shell from "@/components/dashboard/Shell";
import { requireAdminPage } from "@/lib/adminAuth";

export const metadata: Metadata = { title: "Stock and finance", robots: { index: false } };

const LINKS: [string, string][] = [
  ["/finance", "Profit"], ["/finance/sales", "Sales and payments"], ["/finance/movements", "Kitchen issue and waste"],
  ["/finance/ingredients", "Ingredients"], ["/finance/utensils", "Utensils and equipment"], ["/finance/expenses", "Expenses"],
];

export default async function FinanceLayout({ children }: { children: ReactNode }) {
  await requireAdminPage();
  return <Shell title="Stock and finance" links={LINKS}>{children}</Shell>;
}
