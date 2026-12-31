import { FINANCE_RESOURCES } from "@/lib/fields";
import { resourceHandlers } from "@/lib/resourceApi";

const handlers = resourceHandlers(FINANCE_RESOURCES);
export const GET = handlers.list;
export const POST = handlers.create;
