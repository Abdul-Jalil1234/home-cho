import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPrivatePage = createRouteMatcher(["/account(.*)", "/checkout(.*)", "/admin(.*)", "/finance(.*)"]);
const isApi = createRouteMatcher(["/api/(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  // Reject cross-site writes to the API (CSRF defence in depth).
  if (isApi(req) && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (origin && (!URL.canParse(origin) || new URL(origin).host !== host)) {
      return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
    }
  }
  // Sign-in gate only. Admin rights are checked in layouts and in every API route.
  if (isPrivatePage(req)) await auth.protect();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|webm)).*)",
    "/(api|trpc)(.*)",
  ],
};
