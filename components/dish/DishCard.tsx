import Image from "next/image";
import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import type { Dish } from "@/lib/types";
import { OrderButton, WishButton } from "./DishButtons";

export default function DishCard({ dish }: { dish: Dish }) {
  const image = dish.images?.[0];
  return (
    <article className="group relative flex flex-col rounded-md border border-shop_dark_green/15 bg-white overflow-hidden">
      <Link href={`/dish/${dish.slug}`} className="relative block aspect-square bg-shop_light_bg overflow-hidden">
        {image ? (
          <Image src={image} alt={dish.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover group-hover:scale-105 hoverEffect" />
        ) : (
          <UtensilsCrossed className="absolute inset-0 m-auto w-10 h-10 text-gray-300" aria-hidden />
        )}
        {!dish.available && (
          <span className="absolute top-2 left-2 rounded-full bg-dark-color text-white text-xs font-semibold px-2 py-1">Sold out</span>
        )}
      </Link>
      <WishButton dishId={dish._id} name={dish.name} className="absolute top-2 right-2" />
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-xs uppercase text-light-color">{dish.category?.name}</p>
        <h3 className="font-semibold text-shop_dark_green line-clamp-2">
          <Link href={`/dish/${dish.slug}`}>{dish.name}</Link>
        </h3>
        <p className="font-bold text-shop_light_green">{formatCurrency(dish.price)}</p>
        <OrderButton dishId={dish._id} available={dish.available} className="mt-auto" />
      </div>
    </article>
  );
}

export function DishGrid({ dishes }: { dishes: Dish[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {dishes.map((d) => (
        <DishCard key={d._id} dish={d} />
      ))}
    </div>
  );
}
