import Movements from "@/components/dashboard/Movements";
import { requireAdminPage } from "@/lib/adminAuth";

export default async function Page() {
  await requireAdminPage();
  return <Movements />;
}
