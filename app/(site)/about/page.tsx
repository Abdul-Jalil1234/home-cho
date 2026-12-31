import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/Container";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const { pickupLocation } = await getSettings();
  return (
    <Container className="py-8 max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold text-shop_dark_green">About {siteConfig.displayName}</h1>
      <p className="leading-relaxed">{siteConfig.description}</p>
      <h2 className="text-xl font-bold">How it works</h2>
      <ol className="list-decimal pl-5 space-y-1">
        <li>Choose your dishes and check out.</li>
        <li>Pay in person or by bank transfer.</li>
        <li>We notify you when your order is ready.</li>
      </ol>
      <p><strong>Pickup:</strong> {pickupLocation}</p>
      <Link href="/menu" className="inline-block rounded-md bg-shop_btn_dark_green px-6 py-3 text-sm font-semibold text-white">See the menu</Link>
    </Container>
  );
}
