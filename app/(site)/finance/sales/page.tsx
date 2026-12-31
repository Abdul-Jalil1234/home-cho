import Sales from "@/components/dashboard/Sales";
import { requireAdminPage } from "@/lib/adminAuth";

export default async function Page() {
  await requireAdminPage();
  return <Sales />;
}
