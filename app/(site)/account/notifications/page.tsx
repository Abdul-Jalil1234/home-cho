import type { Metadata } from "next";
import Container from "@/components/Container";
import NotificationList from "@/components/NotificationList";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return (
    <Container className="py-8 max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Notifications</h1>
      <NotificationList />
    </Container>
  );
}
