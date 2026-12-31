import SettingsForm from "@/components/dashboard/SettingsForm";
import { requireAdminPage } from "@/lib/adminAuth";
import { getDishes, getSettings } from "@/lib/queries";

export default async function Page() {
  await requireAdminPage();
  const [settings, dishes] = await Promise.all([getSettings(), getDishes()]);
  return <SettingsForm settings={settings} dishes={dishes.map(({ _id, name }) => ({ _id, name }))} />;
}
