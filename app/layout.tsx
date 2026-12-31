import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import Providers from "@/components/Providers";
import { siteConfig } from "@/config/site";
import "./globals.css";

const poppins = localFont({
  src: "./fonts/Poppins.woff2",
  variable: "--font-poppins",
  weight: "400",
  preload: false,
});
const raleway = localFont({
  src: "./fonts/Raleway.woff2",
  variable: "--font-raleway",
  weight: "100 900",
});

const opensans = localFont({
  src: "./fonts/Open Sans.woff2",
  variable: "--font-open-sans",
  weight: "100 800",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { template: `%s | ${siteConfig.displayName}`, default: `${siteConfig.displayName} - ${siteConfig.tagline}` },
  description: siteConfig.description,
};

/** Brand colours from .env, exposed as CSS variables (see app/globals.css). */
const brandStyle = {
  "--brand-primary": siteConfig.colors.primary,
  "--brand-primary-hover": siteConfig.colors.primaryHover,
  "--brand-dark": siteConfig.colors.dark,
  "--brand-dark-hover": siteConfig.colors.darkHover,
  "--brand-accent": siteConfig.colors.accent,
  "--brand-tint": siteConfig.colors.tint,
  "--brand-primary-soft": siteConfig.colors.primarySoft,
} as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={brandStyle}>
      <body className={`${poppins.variable} ${raleway.variable} ${opensans.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
