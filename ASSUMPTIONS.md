# Assumptions

## Project
- Intermart code and content was moved to `_intermart/` (not deleted) and is excluded from type check and build. Home Cho was rebuilt from it, keeping the theme, fonts, Clerk pages, UI components and server patterns.
- Currency MUR, time zone Indian/Mauritius. Orders are collected on campus: no delivery, fee or tax. Stripe was removed.
- Admin list is the server-only `ADMIN_EMAILS` (verified emails only).
- Added dependencies: `server-only` (stops server code reaching the browser), `qrcode` (menu QR code; Intermart had none).

## Data
- Private records use IDs containing a dot, which Sanity never serves without a token. A private dataset is still recommended.
- Uploads are limited to 4 MB because Vercel limits request bodies to about 4.5 MB. Larger videos can be added in /studio.
- Blog bodies are plain text with blank lines between paragraphs.

## Orders
- Status flow: placed, preparing, ready, completed (steps may be skipped forward), or cancelled before completion.
- Cancelling a paid order records a refund (negative sale dated that day) in the same step, so earlier days never change. A completed order can be refunded separately.
- Online orders need sign-in; reward points are awarded when payment is confirmed and reversed on refund. Points are not redeemable yet.

## Stock
- Cost per unit is a weighted average, updated on restock. Each movement keeps the cost at the time it was made.
- A stock count correction changes quantity only and does not count in profit. Log losses as waste so they do.
- Opening quantity is entered when an ingredient is created; after that only movements change it.
- Ingredients with history cannot be deleted.

## Sales and profit
- The business day is decided in NEXT_PUBLIC_TIME_ZONE, from the time payment was confirmed.
- A walk-in sale uses the menu total unless the owner types a different amount. Unpaid walk-ins can be voided.
- "Best sellers" counts paid, not refunded, orders.

## Dependencies
- Next.js upgraded to 16.5.3 and Nodemailer to 10.x for security fixes. Packages only the old Intermart code used were removed from package.json.
- `pnpm audit` still reports issues inside the Sanity Studio packages (transitive). Fixing them needs the Sanity v5/v6 major upgrade, which was not done.
