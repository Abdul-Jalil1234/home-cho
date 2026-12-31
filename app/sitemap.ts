import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getDishes, getPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [dishes, posts] = await Promise.all([getDishes(), getPosts()]);
  const paths = ["", "/menu", "/blog", "/about", "/contact", ...dishes.map((d) => `/dish/${d.slug}`), ...posts.map((p) => `/blog/${p.slug}`)];
  return paths.map((p) => ({ url: `${siteConfig.url}${p}` }));
}
