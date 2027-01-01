import { FINANCE_RESOURCES } from "@/lib/fields";
import { resourceHandlers } from "@/lib/resourceApi";
import { checkLowStock } from "@/lib/stock";

const handlers = resourceHandlers(FINANCE_RESOURCES);
export const GET = handlers.list;
export async function POST(req: Request, ctx: { params: Promise<{ resource: string }> }) {
  const res = await handlers.create(req, ctx);
  const { resource } = await ctx.params;
  // A new ingredient may already be at or below its alert level.
  if (res.ok && resource === "ingredients") {
    const { id } = (await res.clone().json()) as { id: string };
    await checkLowStock(id).catch((e) => console.error("Low stock check failed:", e));
  }
  return res;
}
