import "server-only";
import { createClient, type SanityClient } from "next-sanity";

let client: SanityClient | null = null;

/** Authenticated Sanity client. Server only, so the token never reaches the browser. */
export function db(): SanityClient {
  client ??= createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "missing-project-id",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-11-09",
    token: process.env.SANITY_API_TOKEN,
    useCdn: false,
    perspective: "published",
  });
  return client;
}

export const isSanityConfigured = (): boolean =>
  !!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID && !!process.env.SANITY_API_TOKEN;

/** IDs containing a dot are never readable without a token, even in a public dataset. */
export const privateId = (type: string): string => `private.${type}.${crypto.randomUUID()}`;
export const publicId = (type: string): string => `${type}-${crypto.randomUUID()}`;
