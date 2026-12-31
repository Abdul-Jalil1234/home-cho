import { formatDateTime } from "@/lib/dates";
import { STATUS_LABEL } from "@/lib/status";
import type { Order, OrderStatus } from "@/lib/types";

const STEPS: OrderStatus[] = ["placed", "preparing", "ready", "completed"];

export default function OrderTimeline({ order }: { order: Order }) {
  const cancelled = order.status === "cancelled";
  const steps = cancelled ? (["placed", "cancelled"] as OrderStatus[]) : STEPS;
  const current = steps.indexOf(order.status);
  return (
    <ol aria-label="Order progress" className="space-y-4">
      {steps.map((step, i) => {
        const done = i <= current;
        const at = order.history?.find((h) => h.status === step)?.at;
        return (
          <li key={step} aria-current={i === current ? "step" : undefined} className="flex gap-3 items-start">
            <span className={`mt-1 h-4 w-4 rounded-full border-2 ${done ? (cancelled && i ? "bg-red-600 border-red-600" : "bg-shop_light_green border-shop_light_green") : "border-gray-300"}`} />
            <div>
              <p className={`text-sm font-semibold ${done ? "" : "text-gray-400"}`}>{STATUS_LABEL[step]}</p>
              {at && <p className="text-xs text-light-color">{formatDateTime(at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
