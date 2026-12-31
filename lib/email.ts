import "server-only";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

const user = () => process.env.SENDER_EMAIL_ADDRESS || "";

function transport() {
  const { GMAIL_APP_PASSWORD: pass, GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret, GOOGLE_REFRESH_TOKEN: refreshToken } = process.env;
  if (!user()) return null;
  if (pass) return nodemailer.createTransport({ service: "gmail", auth: { user: user(), pass } });
  if (clientId && clientSecret && refreshToken) {
    return nodemailer.createTransport({ service: "gmail", auth: { type: "OAuth2", user: user(), clientId, clientSecret, refreshToken } });
  }
  return null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Send a branded email. Returns false (and never throws) if email is not set up or fails. */
export async function sendEmail(to: string, subject: string, message: string, link?: string): Promise<boolean> {
  const mailer = transport();
  if (!mailer || !to) return false;
  const url = link ? `${siteConfig.url}${link}` : "";
  try {
    await mailer.sendMail({
      from: { name: siteConfig.displayName, address: user() },
      to,
      subject: `${subject} - ${siteConfig.displayName}`,
      text: `${message}\n\n${url}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #eee;border-radius:12px;overflow:hidden">
<div style="background:${siteConfig.colors.primary};color:#fff;padding:18px 24px;font-size:20px;font-weight:700">${esc(siteConfig.displayName)}</div>
<div style="padding:24px;color:#222"><h2 style="margin-top:0">${esc(subject)}</h2><p style="white-space:pre-line">${esc(message)}</p>
${url ? `<p><a href="${esc(url)}" style="background:${siteConfig.colors.primary};color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">View details</a></p>` : ""}</div></div>`,
    });
    return true;
  } catch (error) {
    console.error("Email failed:", error);
    return false;
  }
}
