import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Container from "@/components/Container";
import { getPost } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <Container className="py-8 max-w-3xl">
      <article className="space-y-5">
        <p className="text-xs text-light-color">{post.publishedAt}</p>
        <h1 className="text-3xl font-bold text-shop_dark_green">{post.title}</h1>
        {post.image && (
          <div className="relative h-64 sm:h-96">
            <Image src={post.image} alt="" fill priority sizes="768px" className="object-cover rounded-xl" />
          </div>
        )}
        {post.body.split(/\n{2,}/).map((p, i) => (
          <p key={i} className="leading-relaxed whitespace-pre-line">{p}</p>
        ))}
      </article>
    </Container>
  );
}
