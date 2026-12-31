import "server-only";
import { NextResponse } from "next/server";

export class AppError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

/** Wrap a route handler: known errors become clear messages, others a generic 500. */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof AppError) return NextResponse.json({ error: error.message }, { status: error.status });
    if ((error as { statusCode?: number })?.statusCode === 409) {
      return NextResponse.json({ error: "This record changed just now. Please try again." }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  if (Number(req.headers.get("content-length") ?? 0) > 100_000) throw new AppError("Request too large.", 413);
  try {
    const body: unknown = await req.json();
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    // handled below
  }
  throw new AppError("Invalid request body.");
}

const hits = new Map<string, { count: number; reset: number }>();

/** Fixed-window limiter, per server instance. Use a shared store if traffic grows. */
export function rateLimit(req: Request, bucket: string, limit = 30, windowMs = 60_000): void {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    if (hits.size > 5000) hits.clear();
    hits.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  if (++entry.count > limit) throw new AppError("Too many requests. Please wait a minute.", 429);
}
