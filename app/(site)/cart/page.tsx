import type { Metadata } from "next";
import Container from "@/components/Container";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Your cart" };

export default function Page() {
  return (
    <Container className="py-8 space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Your cart</h1>
      <CartView />
    </Container>
  );
}
