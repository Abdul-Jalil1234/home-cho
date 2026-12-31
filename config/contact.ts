import { siteConfig } from "./site";

export const contactConfig = {
  company: {
    name: siteConfig.displayName,
    email: process.env.NEXT_PUBLIC_COMPANY_EMAIL || "hello@example.com",
    phone: process.env.NEXT_PUBLIC_COMPANY_PHONE || "+230 000 0000",
    address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "Campus address",
    city: process.env.NEXT_PUBLIC_COMPANY_CITY || "Mauritius",
  },
  businessHours: {
    weekday: process.env.NEXT_PUBLIC_COMPANY_BUSINESS_HOURS_WEEKDAY || "Monday - Friday: 8AM - 5PM",
    weekend: process.env.NEXT_PUBLIC_COMPANY_BUSINESS_HOURS_WEEKEND || "Weekends: closed",
  },
  socialMedia: {
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  },
};
