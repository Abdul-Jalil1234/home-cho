import { FINANCE_RESOURCES } from "@/lib/fields";
import { resourceHandlers } from "@/lib/resourceApi";
import { checkLowStock } from "@/lib/stock";
import { docId } from "@/lib/validate";

const handlers = resourceHandlers(FINANCE_RESOURCES);
type Ctx = { params: Promise<{ resource: string; id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  const res = await handlers.update(req, ctx);
  const { resource, id } = await ctx.params;
  // A changed alert level may start or end a shortage.
  if (res.ok && resource === "ingredients") await checkLowStock(docId(id));
  return res;
}
export const DELETE = handlers.remove;
