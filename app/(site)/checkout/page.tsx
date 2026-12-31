import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Container from "@/components/Container";
import CheckoutForm from "@/components/CheckoutForm";
import { getViewer } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in?redirectTo=/checkout");
  const [settings, phone] = await Promise.all([
    getSettings(),
    db().fetch<string | null>(`*[_type == "customer" && clerkUserId == $id][0].phone`, { id: viewer.userId }),
  ]);
  return (
    <Container className="py-8 space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Checkout</h1>
      <CheckoutForm settings={settings} phone={phone ?? undefined} />
    </Container>
  );
}
