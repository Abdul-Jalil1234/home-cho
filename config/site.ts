/**
 * Single source of truth for the restaurant's identity. Change the NEXT_PUBLIC_*
 * values in `.env.local` (see `.env.example`); no code changes are needed.
 */
const env = (value: string | undefined, fallback: string): string =>
  value && value.trim() ? value.trim() : fallback;

const name = env(process.env.NEXT_PUBLIC_COMPANY_NAME, "Home Cho");
const branch = env(process.env.NEXT_PUBLIC_COMPANY_BRANCH, "");
const displayName = branch ? `${name} ${branch}` : name;
const tagline = env(process.env.NEXT_PUBLIC_COMPANY_TAGLINE, "Home-style food, cooked fresh on campus");

export const siteConfig = {
  name,
  branch,
  displayName,
  tagline,
  description: env(
    process.env.NEXT_PUBLIC_COMPANY_DESCRIPTION,
    `Order from ${displayName}: see the menu, order online and collect on campus.`
  ),
  url: env(process.env.NEXT_PUBLIC_BASE_URL, "http://localhost:3000").replace(/\/+$/, ""),
  logo: {
    src: env(process.env.NEXT_PUBLIC_COMPANY_LOGO, "/logo.svg"),
    alt: `${displayName} logo`,
    width: Number(env(process.env.NEXT_PUBLIC_COMPANY_LOGO_WIDTH, "220")),
    height: Number(env(process.env.NEXT_PUBLIC_COMPANY_LOGO_HEIGHT, "60")),
  },
  colors: {
    primary: env(process.env.NEXT_PUBLIC_BRAND_PRIMARY, "#e00024"),
    primaryHover: env(process.env.NEXT_PUBLIC_BRAND_PRIMARY_HOVER, "#b8001d"),
    dark: env(process.env.NEXT_PUBLIC_BRAND_DARK, "#111111"),
    darkHover: env(process.env.NEXT_PUBLIC_BRAND_DARK_HOVER, "#2b2b2b"),
    accent: env(process.env.NEXT_PUBLIC_BRAND_ACCENT, "#ff5a36"),
    tint: env(process.env.NEXT_PUBLIC_BRAND_TINT, "#fdeced"),
    primarySoft: env(process.env.NEXT_PUBLIC_BRAND_PRIMARY_SOFT, "#f6a5ab"),
  },
  currency: {
    code: env(process.env.NEXT_PUBLIC_CURRENCY_CODE, "MUR").toUpperCase(),
    locale: env(process.env.NEXT_PUBLIC_LOCALE, "en-MU"),
  },
  /** IANA time zone that decides which calendar day a payment belongs to. */
  timeZone: env(process.env.NEXT_PUBLIC_TIME_ZONE, "Indian/Mauritius"),
  pickupLocation: env(process.env.NEXT_PUBLIC_PICKUP_LOCATION, "Collect at the Home Cho counter on campus"),
  /** Spend this much (in store currency) to earn one reward point. 0 disables points. */
  pointsPerAmount: Number(env(process.env.NEXT_PUBLIC_POINTS_PER_AMOUNT, "100")),
  realtime: {
    notificationPollSeconds: Number(env(process.env.NEXT_PUBLIC_NOTIFICATION_POLL_SECONDS, "15")),
  },
} as const;

/** Server-side fallbacks; the values saved in Settings (/admin/settings) win. */
export const bankDefaults = () => ({
  bankName: env(process.env.BANK_NAME, ""),
  accountName: env(process.env.BANK_ACCOUNT_NAME, ""),
  accountNumber: env(process.env.BANK_ACCOUNT_NUMBER, ""),
});
