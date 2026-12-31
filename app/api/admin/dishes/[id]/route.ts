import { ADMIN_RESOURCES } from "@/lib/fields";
import { resourceHandlers } from "@/lib/resourceApi";

const handlers = resourceHandlers(ADMIN_RESOURCES);
type Ctx = { params: Promise<{ id: string }> };
const dish = (ctx: Ctx) => ({ params: ctx.params.then(({ id }) => ({ resource: "dishes", id })) });
export const PUT = (req: Request, ctx: Ctx) => handlers.update(req, dish(ctx));
export const DELETE = (req: Request, ctx: Ctx) => handlers.remove(req, dish(ctx));
