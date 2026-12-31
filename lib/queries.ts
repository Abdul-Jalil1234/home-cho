import "server-only";
import { db, isSanityConfigured } from "./db";
import { bankDefaults, siteConfig } from "@/config/site";
import type { Banner, BlogPost, Category, Dish, Settings } from "./types";

/** Public reads return the fallback instead of crashing when Sanity is unreachable. */
async function read<T>(query: string, params: Record<string, unknown>, fallback: T): Promise<T> {
  if (!isSanityConfigured()) return fallback;
  return (await db().fetch<T | null>(query, params)) ?? fallback;
}

export const DISH_PROJECTION = `{
  _id, name, "slug": slug.current, price, description, ingredients, allergens, featured,
  "available": available != false,
  "images": images[].asset->url,
  "video": video.asset->url,
  "category": category->{_id, name, "slug": slug.current}
}`;

export const getDishes = () => read<Dish[]>(`*[_type == "dish" && defined(slug.current)] | order(name asc) ${DISH_PROJECTION}`, {}, []);
export const getDish = (slug: string) =>
  read<Dish | null>(`*[_type == "dish" && slug.current == $slug][0] ${DISH_PROJECTION}`, { slug }, null);
export const getDishesByIds = (ids: string[]) => read<Dish[]>(`*[_type == "dish" && _id in $ids] ${DISH_PROJECTION}`, { ids }, []);
export const getCategories = () =>
  read<Category[]>(`*[_type == "category"] | order(name asc){_id, name, "slug": slug.current, description}`, {}, []);
export const getBanners = () =>
  read<Banner[]>(`*[_type == "banner" && active == true] | order(_createdAt desc){_id, title, subtitle, link, "image": image.asset->url}`, {}, []);

const POST = `{_id, title, "slug": slug.current, excerpt, body, publishedAt, "image": image.asset->url}`;
export const getPosts = () => read<BlogPost[]>(`*[_type == "blogPost" && published == true] | order(publishedAt desc) ${POST}`, {}, []);
export const getPost = (slug: string) =>
  read<BlogPost | null>(`*[_type == "blogPost" && published == true && slug.current == $slug][0] ${POST}`, { slug }, null);

export async function getSettings(): Promise<Settings> {
  const saved = await read<Partial<Settings> | null>(
    `*[_id == "private.siteSettings"][0]{bankName, accountName, accountNumber, pickupLocation, "dishOfTheDayId": dishOfTheDay._ref}`,
    {},
    null
  );
  const env = bankDefaults();
  return {
    bankName: saved?.bankName || env.bankName,
    accountName: saved?.accountName || env.accountName,
    accountNumber: saved?.accountNumber || env.accountNumber,
    pickupLocation: saved?.pickupLocation || siteConfig.pickupLocation,
    dishOfTheDayId: saved?.dishOfTheDayId,
  };
}
