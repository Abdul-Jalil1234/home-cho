import type { OrderStatus } from "./types";

export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  placed: ["preparing", "ready", "completed", "cancelled"],
  preparing: ["ready", "completed", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed", preparing: "Preparing", ready: "Ready", completed: "Completed", cancelled: "Cancelled",
};

export const METHOD_LABEL = { in_person: "In person", bank_transfer: "Bank transfer" } as const;
