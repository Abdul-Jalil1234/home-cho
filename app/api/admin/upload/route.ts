import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { AppError, handle } from "@/lib/http";

const MAX = 4 * 1024 * 1024;
const ascii = (b: Buffer, from: number, to: number) => b.subarray(from, to).toString("latin1");

/** Check the file's own bytes: the browser's declared type cannot be trusted. */
function sniff(b: Buffer): { kind: "image" | "file"; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { kind: "image", type: "image/jpeg" };
  if (ascii(b, 1, 4) === "PNG") return { kind: "image", type: "image/png" };
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP") return { kind: "image", type: "image/webp" };
  if (ascii(b, 4, 8) === "ftyp") return { kind: "file", type: "video/mp4" };
  if (b.readUInt32BE(0) === 0x1a45dfa3) return { kind: "file", type: "video/webm" };
  return null;
}

export function POST(req: Request) {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    if (Number(req.headers.get("content-length") ?? 0) > MAX + 10_000) throw new AppError("File is larger than 4 MB.", 413);
    const file = (await req.formData()).get("file");
    if (!(file instanceof File) || file.size < 12) throw new AppError("Choose a file.");
    if (file.size > MAX) throw new AppError("File is larger than 4 MB.", 413);
    const buffer = Buffer.from(await file.arrayBuffer());
    const found = sniff(buffer);
    if (!found) throw new AppError("Only JPG, PNG, WebP, MP4 or WebM files are allowed.");
    const asset = await db().assets.upload(found.kind, buffer, { contentType: found.type, filename: file.name.slice(0, 80) });
    return NextResponse.json({ id: asset._id, kind: found.kind }, { status: 201 });
  });
}
