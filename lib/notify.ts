import "server-only";
import { after } from "next/server";
import { db, privateId } from "./db";
import { sendEmail } from "./email";
import { getAdminEmails } from "./adminUtils";

/** Run work after the response is sent, so email never slows a request down. */
export function runAfter(task: () => Promise<unknown>): void {
  const safe = () => task().catch((e) => console.error("Background task failed:", e));
  try {
    after(safe);
  } catch {
    void safe();
  }
}

type Message = { title: string; message: string; link?: string };

const create = (recipient: string, m: Message) =>
  db().create({ _id: privateId("notification"), _type: "notification", recipient, ...m, read: false, createdAt: new Date().toISOString() });

/** In-app notification plus email for a customer. */
export function notifyCustomer(clerkUserId: string | undefined, email: string | undefined, m: Message): void {
  if (!clerkUserId) return;
  runAfter(async () => {
    await create(clerkUserId, m);
    const wantsEmail = await db().fetch<boolean | null>(`*[_type == "customer" && clerkUserId == $id][0].emailNotifications`, { id: clerkUserId });
    if (email && wantsEmail !== false) await sendEmail(email, m.title, m.message, m.link);
  });
}

/** In-app notification for the owners; email too unless `email` is false. */
export function notifyOwner(m: Message, email = true): void {
  runAfter(async () => {
    await create("admin", m);
    if (email) await Promise.all(getAdminEmails().map((to) => sendEmail(to, m.title, m.message, m.link)));
  });
}
