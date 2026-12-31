export type Category = { _id: string; name: string; slug: string; description?: string };
export type Dish = {
  _id: string; name: string; slug: string; price: number; description?: string; ingredients?: string[]; allergens?: string[];
  featured?: boolean; available: boolean; images?: string[]; video?: string; category?: Category | null;
};
export type Banner = { _id: string; title: string; subtitle?: string; link?: string; image?: string };
export type BlogPost = { _id: string; title: string; slug: string; excerpt?: string; body: string; publishedAt: string; image?: string };
export type Settings = { bankName: string; accountName: string; accountNumber: string; pickupLocation: string; dishOfTheDayId?: string };
export type OrderStatus = "placed" | "preparing" | "ready" | "completed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "cancelled" | "refunded";
export type PaymentMethod = "in_person" | "bank_transfer";
export type OrderLine = { _key?: string; dishId: string; name: string; quantity: number; unitPrice: number; lineTotal: number };
export type Order = {
  _id: string; _rev: string; orderNumber: string; clerkUserId?: string; customerName: string; email?: string; phone?: string; note?: string;
  items: OrderLine[]; total: number; method: PaymentMethod; transferReference?: string; status: OrderStatus; paymentStatus: PaymentStatus;
  walkIn?: boolean; paidBy?: string; paidAt?: string; placedAt: string; history?: { _key: string; status: string; at: string; by?: string }[];
};
