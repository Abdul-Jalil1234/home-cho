import { ADMIN_RESOURCES } from "@/lib/fields";
import { resourceHandlers } from "@/lib/resourceApi";

const handlers = resourceHandlers(ADMIN_RESOURCES);
export const GET = handlers.list;
export const POST = handlers.create;
