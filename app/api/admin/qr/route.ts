import QRCode from "qrcode";
import { requireAdmin } from "@/lib/adminAuth";
import { siteConfig } from "@/config/site";
import { handle } from "@/lib/http";

/** Printable QR code that opens the menu. */
export function GET() {
  return handle(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return guard.response;
    const svg = await QRCode.toString(`${siteConfig.url}/menu`, { type: "svg", margin: 2, width: 600 });
    return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Content-Disposition": 'inline; filename="home-cho-menu-qr.svg"' } });
  });
}
