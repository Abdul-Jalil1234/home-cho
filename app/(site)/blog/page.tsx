import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/Container";
import EmptyState from "@/components/EmptyState";
import { getPosts } from "@/lib/queries";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <Container className="py-8 space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Blog</h1>
      {posts.length === 0 && <EmptyState title="No posts yet" />}
      <div className="grid gap-5 md:grid-cols-3">
        {posts.map((p) => (
          <Link key={p._id} href={`/blog/${p.slug}`} className="group rounded-xl border bg-white overflow-hidden">
            {p.image && (
              <div className="relative h-44">
                <Image src={p.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              </div>
            )}
            <div className="p-4 space-y-2">
              <p className="text-xs text-light-color">{p.publishedAt}</p>
              <h2 className="font-semibold text-shop_dark_green group-hover:text-shop_light_green">{p.title}</h2>
              <p className="text-sm text-light-color line-clamp-3">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
