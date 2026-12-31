import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/Container";
import { OrderButton, WishButton } from "@/components/dish/DishButtons";
import { DishGrid } from "@/components/dish/DishCard";
import Gallery from "@/components/dish/Gallery";
import Reviews, { type Review } from "@/components/dish/Reviews";
import { getViewer } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/currency";
import { getDish, getDishes } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dish = await getDish((await params).slug);
  return dish ? { title: dish.name, description: dish.description } : {};
}

export default async function DishPage({ params }: Props) {
  const dish = await getDish((await params).slug);
  if (!dish) notFound();
  const related = (await getDishes()).filter((d) => d._id !== dish._id && d.category?._id === dish.category?._id).slice(0, 4);
  const [reviews, viewer] = await Promise.all([
    db().fetch<Review[]>(`*[_type == "review" && dish._ref == $id] | order(createdAt desc)[0...30]{_id, author, rating, comment}`, { id: dish._id }),
    getViewer(),
  ]);
  return (
    <Container className="py-8 space-y-12">
      <div className="grid gap-8 md:grid-cols-2">
        <Gallery images={dish.images} video={dish.video} name={dish.name} />
        <div className="space-y-4">
          <p className="text-xs uppercase text-light-color">{dish.category?.name}</p>
          <h1 className="text-3xl font-bold text-shop_dark_green">{dish.name}</h1>
          <p className="text-2xl font-bold text-shop_light_green">{formatCurrency(dish.price)}</p>
          <p className={`text-sm font-semibold ${dish.available ? "text-green-700" : "text-red-600"}`}>
            {dish.available ? "Available today" : "Sold out"}
          </p>
          {dish.description && <p className="text-light-color leading-relaxed">{dish.description}</p>}
          <div className="flex gap-3 items-center">
            <OrderButton dishId={dish._id} available={dish.available} label="Add to cart" className="px-8 py-3" />
            <WishButton dishId={dish._id} name={dish.name} className="p-3" />
          </div>
          <dl className="border-t pt-4 space-y-3 text-sm">
            <div>
              <dt className="font-semibold">Ingredients</dt>
              <dd className="text-light-color">{dish.ingredients?.join(", ") || "Ask us at the counter."}</dd>
            </div>
            <div>
              <dt className="font-semibold">Allergens</dt>
              <dd className="text-light-color">{dish.allergens?.join(", ") || "None listed. Ask us if you have an allergy."}</dd>
            </div>
          </dl>
        </div>
      </div>
      <Reviews dishId={dish._id} reviews={reviews} isAdmin={viewer?.isAdmin ?? false} />
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-shop_dark_green">You may also like</h2>
          <DishGrid dishes={related} />
        </section>
      )}
    </Container>
  );
}
