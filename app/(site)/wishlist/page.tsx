import type { Metadata } from "next";
import Container from "@/components/Container";
import WishlistView from "@/components/WishlistView";

export const metadata: Metadata = { title: "Wishlist" };

export default function Page() {
  return (
    <Container className="py-8 space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Wishlist</h1>
      <WishlistView />
    </Container>
  );
}
