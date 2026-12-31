import { NextResponse } from "next/server";
import { requireUser } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { AppError, handle, rateLimit, readJson } from "@/lib/http";
import { docId, num, str } from "@/lib/validate";

/** One review per customer per dish, only after a completed order that included it. */
export function POST(req: Request) {
  return handle(async () => {
    rateLimit(req, "reviews", 10);
    const guard = await requireUser();
    if (!guard.ok) return guard.response;
    const { userId, name } = guard.viewer;
    const body = await readJson(req);
    const dishId = docId(body.dishId, "Dish");
    const rating = Math.round(num(body.rating, "Rating", 1, 5));
    const comment = str(body.comment, "Comment", 500);
    const bought = await db().fetch<number>(
      `count(*[_type == "order" && clerkUserId == $userId && status == "completed" && $dishId in items[].dishId])`,
      { userId, dishId }
    );
    if (!bought) throw new AppError("You can review a dish after you have ordered and received it.", 403);
    await db().createOrReplace({
      _id: `private.review.${userId}.${dishId}`.slice(0, 128), _type: "review",
      dish: { _type: "reference", _ref: dishId, _weak: true }, clerkUserId: userId,
      // Only the first name is shown publicly.
      author: name.includes("@") ? "Customer" : name.split(" ")[0], rating, comment, createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  });
}
