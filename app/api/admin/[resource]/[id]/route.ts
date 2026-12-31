import { ADMIN_RESOURCES } from "@/lib/fields";
import { resourceHandlers } from "@/lib/resourceApi";

const handlers = resourceHandlers(ADMIN_RESOURCES);
export const PUT = handlers.update;
export const DELETE = handlers.remove;
