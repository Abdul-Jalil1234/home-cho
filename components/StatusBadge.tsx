const COLORS: Record<string, string> = {
  placed: "bg-blue-100 text-blue-800", preparing: "bg-amber-100 text-amber-800", ready: "bg-green-100 text-green-800",
  completed: "bg-gray-100 text-gray-700", cancelled: "bg-red-100 text-red-700", paid: "bg-green-100 text-green-800",
  unpaid: "bg-amber-100 text-amber-800", refunded: "bg-purple-100 text-purple-800",
};

export default function StatusBadge({ value }: { value: string }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${COLORS[value] ?? "bg-gray-100"}`}>{value}</span>;
}
