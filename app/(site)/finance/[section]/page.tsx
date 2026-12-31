import { notFound } from "next/navigation";
import FinanceResource from "@/components/dashboard/FinanceResource";
import { requireAdminPage } from "@/lib/adminAuth";
import { FINANCE_RESOURCES } from "@/lib/fields";

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  await requireAdminPage();
  const { section } = await params;
  if (!Object.hasOwn(FINANCE_RESOURCES, section)) notFound();
  return <FinanceResource name={section} />;
}
