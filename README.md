# Home Cho

Online ordering and operations for a small campus restaurant: customer menu and checkout, store admin at `/admin`, stock and finance at `/finance`. Next.js 16, Clerk, Sanity, Tailwind CSS 4.

## Run it
Needs Node 22+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # fill in the values below
pnpm seed                    # 8 dishes, ingredients, 2 posts (never overwrites)
pnpm dev                     # http://localhost:3000
```

Other commands: `pnpm typecheck`, `pnpm lint`, `pnpm test` (profit rule), `pnpm build`, `pnpm seed:dry`.

## Environment variables
**Required**

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk API keys |
| `ADMIN_EMAILS` | Owner emails, comma separated (server only) |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | Sanity project and dataset |
| `SANITY_API_TOKEN` | Sanity token with Editor rights (server only) |
| `NEXT_PUBLIC_BASE_URL` | Site address; used in emails and the QR code |

**Needed for a feature**

| Variable | Feature |
|---|---|
| `SENDER_EMAIL_ADDRESS`, `GMAIL_APP_PASSWORD` | All email |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Email via OAuth2, instead of the app password |
| `BANK_NAME`, `BANK_ACCOUNT_NAME`, `BANK_ACCOUNT_NUMBER` | Bank transfer (or set them in `/admin/settings`, which wins) |
| `CRON_SECRET` | Daily summary email |

**Optional** (defaults in `config/site.ts` and `config/contact.ts`)

| Variables | Purpose |
|---|---|
| `NEXT_PUBLIC_COMPANY_NAME`, `_BRANCH`, `_TAGLINE`, `_DESCRIPTION`, `_LOGO`, `_LOGO_WIDTH`, `_LOGO_HEIGHT` | Identity |
| `NEXT_PUBLIC_COMPANY_EMAIL`, `_PHONE`, `_ADDRESS`, `_CITY`, `_BUSINESS_HOURS_WEEKDAY`, `_BUSINESS_HOURS_WEEKEND` | Contact details |
| `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_PICKUP_LOCATION` | Links and pickup point |
| `NEXT_PUBLIC_CURRENCY_CODE` (MUR), `NEXT_PUBLIC_LOCALE`, `NEXT_PUBLIC_TIME_ZONE` | Money and business day |
| `NEXT_PUBLIC_POINTS_PER_AMOUNT`, `NEXT_PUBLIC_NOTIFICATION_POLL_SECONDS` | Reward points, bell refresh |
| `NEXT_PUBLIC_BRAND_PRIMARY`, `_PRIMARY_HOVER`, `_DARK`, `_DARK_HOVER`, `_ACCENT`, `_TINT`, `_PRIMARY_SOFT` | Colours |
| `NEXT_PUBLIC_SANITY_API_VERSION`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Service settings |

## First admin
1. Put your email in `ADMIN_EMAILS` and restart (or redeploy).
2. Sign up on the site with that email and verify it.
3. Open the account menu: **Store admin** and **Stock and finance** appear.

## Daily use
- `/admin`: confirm payments, move orders through preparing, ready and completed, edit dishes, blog, banners, settings, menu QR code.
- `/finance`: record restocks, kitchen issues, waste, expenses and walk-in sales; read profit and export CSV.
- Profit = sales - (stock used + maintenance + other expenses), in `lib/finance.ts`.

## Deployment checklist
**Sanity**
- [ ] Create a project and dataset (a private dataset if your plan allows it).
- [ ] Create an Editor token.
- [ ] Add your local and live URLs to CORS origins (with credentials) so `/studio` works.

**Clerk**
- [ ] Create an application with email sign-in and email verification on.
- [ ] Use production keys (`pk_live_`, `sk_live_`) on the live domain.

**Email**
- [ ] Turn on 2-step verification for the Gmail account and create an app password.

**Vercel**
- [ ] Import the repository and add every variable above for Production and Preview.
- [ ] Set `NEXT_PUBLIC_BASE_URL` to the live domain, then redeploy (`NEXT_PUBLIC_*` values are fixed at build time).
- [ ] The daily summary runs at 15:00 UTC (19:00 Mauritius) from `vercel.json`.

**Before opening**
- [ ] Run `pnpm seed` once, then replace demo dishes, prices, stock levels and photos.
- [ ] Fill in bank details and pickup location in `/admin/settings`.
- [ ] Place a test order and check the emails.

## Security notes
- Admin pages and every admin or finance API check the signed-in, verified email on the server.
- Prices and totals are calculated on the server. Customers can read only their own orders.
- Orders, payments, stock and customer records use IDs that Sanity does not serve without a token.
- Recipe quantities are stored on the dish, so in a public dataset they are readable (costs are not).
- Rate limiting is per server instance. Add a shared store (for example Upstash) if traffic grows.

The original Intermart code was removed; it is in git history (up to commit 9e3498c).
