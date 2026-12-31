import "server-only";
import { cache } from "react";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { isUserAdmin } from "./adminUtils";

export type Viewer = { userId: string; email: string; name: string; isAdmin: boolean };

/** The signed-in user. Admin rights require a verified email listed in ADMIN_EMAILS. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const user = await currentUser();
  if (!user) return null;
  const primary = user.primaryEmailAddress;
  const email = primary?.emailAddress.toLowerCase() ?? "";
  const verified = primary?.verification?.status === "verified";
  return {
    userId: user.id,
    email,
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || email,
    isAdmin: verified && isUserAdmin(email),
  };
});

type Guard = { ok: true; viewer: Viewer } | { ok: false; response: NextResponse };

export async function requireUser(): Promise<Guard> {
  const viewer = await getViewer();
  return viewer
    ? { ok: true, viewer }
    : { ok: false, response: NextResponse.json({ error: "Please sign in." }, { status: 401 }) };
}

export async function requireAdmin(): Promise<Guard> {
  const guard = await requireUser();
  if (!guard.ok || guard.viewer.isAdmin) return guard;
  return { ok: false, response: NextResponse.json({ error: "Admin access required." }, { status: 403 }) };
}

/** For pages and layouts. */
export async function requireAdminPage(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");
  if (!viewer.isAdmin) redirect("/access-denied");
  return viewer;
}
