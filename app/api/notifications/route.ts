import { NextResponse } from "next/server";
import { requireUser, type Viewer } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { handle, readJson } from "@/lib/http";
import { docId } from "@/lib/validate";

/** Owners also see the notifications addressed to "admin". */
const recipients = (v: Viewer) => (v.isAdmin ? [v.userId, "admin"] : [v.userId]);
const MINE = `_type == "notification" && recipient in $to`;

export function GET(req: Request) {
  return handle(async () => {
    const guard = await requireUser();
    if (!guard.ok) return guard.response;
    const params = { to: recipients(guard.viewer) };
    const headers = { "Cache-Control": "private, no-store" };
    if (new URL(req.url).searchParams.get("count")) {
      const count = await db().fetch<number>(`count(*[${MINE} && read != true])`, params);
      return NextResponse.json({ count }, { headers });
    }
    const notifications = await db().fetch(`*[${MINE}] | order(createdAt desc)[0...50]{_id, title, message, link, read, createdAt}`, params);
    return NextResponse.json({ notifications }, { headers });
  });
}

/** Mark one notification (or all of them) as read. */
export function PATCH(req: Request) {
  return handle(async () => {
    const guard = await requireUser();
    if (!guard.ok) return guard.response;
    const body = await readJson(req);
    const id = body.id ? docId(body.id) : null;
    const ids = await db().fetch<string[]>(`*[${MINE} && read != true && (!defined($id) || _id == $id)][0...200]._id`, {
      to: recipients(guard.viewer), id,
    });
    if (ids.length) {
      const tx = db().transaction();
      ids.forEach((n) => tx.patch(n, (p) => p.set({ read: true })));
      await tx.commit();
    }
    return NextResponse.json({ ok: true });
  });
}
