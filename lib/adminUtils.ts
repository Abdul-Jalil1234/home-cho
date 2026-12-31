import "server-only";

/** Owner emails. Server only: this list is never sent to the browser. */
export const getAdminEmails = (): string[] =>
  (process.env.ADMIN_EMAILS || "")
    .replace(/[[\]]/g, "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export const isUserAdmin = (email: string | null | undefined): boolean =>
  !!email && getAdminEmails().includes(email.toLowerCase());
