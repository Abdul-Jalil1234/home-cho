import { notFound } from "next/navigation";
import AdminResource from "@/components/dashboard/AdminResource";
import { requireAdminPage } from "@/lib/adminAuth";
import { ADMIN_RESOURCES } from "@/lib/fields";

export default async function Page({ params }: { params: Promise<{ resource: string }> }) {
  await requireAdminPage();
  const { resource } = await params;
  if (!Object.hasOwn(ADMIN_RESOURCES, resource)) notFound();
  return <AdminResource name={resource} />;
}
