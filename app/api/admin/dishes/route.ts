import { ADMIN_RESOURCES } from "@/lib/fields";
import { resourceHandlers } from "@/lib/resourceApi";

const handlers = resourceHandlers(ADMIN_RESOURCES);
const ctx = { params: Promise.resolve({ resource: "dishes" }) };
export const GET = (req: Request) => handlers.list(req, ctx);
export const POST = (req: Request) => handlers.create(req, ctx);
