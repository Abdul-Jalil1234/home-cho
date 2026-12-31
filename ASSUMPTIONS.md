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
