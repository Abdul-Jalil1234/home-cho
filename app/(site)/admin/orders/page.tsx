import OrdersManager from "@/components/dashboard/OrdersManager";
import { requireAdminPage } from "@/lib/adminAuth";

export default async function Page() {
  await requireAdminPage();
  return <OrdersManager />;
}
