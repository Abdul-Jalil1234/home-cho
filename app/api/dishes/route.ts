import { NextResponse } from "next/server";
import { handle, rateLimit } from "@/lib/http";
import { getDishesByIds } from "@/lib/queries";

/** Current price and availability for the dishes in a device cart or wishlist. */
export function GET(req: Request) {
  return handle(async () => {
    rateLimit(req, "dishes", 120);
    const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter((x) => /^[A-Za-z0-9_-]{1,128}$/.test(x)).slice(0, 100);
    return NextResponse.json({ dishes: ids.length ? await getDishesByIds(ids) : [] });
  });
}
