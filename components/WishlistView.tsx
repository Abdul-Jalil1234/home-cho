"use client";

import EmptyState from "@/components/EmptyState";
import { DishGrid } from "@/components/dish/DishCard";
import { useDishes } from "@/components/useDishes";
import { useMounted } from "@/components/useMounted";
import { useCart } from "@/store";

export default function WishlistView() {
  const mounted = useMounted();
  const ids = useCart((s) => s.wishlist);
  const { dishes, loading, error } = useDishes(ids);
  if (!mounted || (loading && ids.length)) return <p role="status">Loading your wishlist...</p>;
  if (error) return <p role="alert" className="text-red-600">We could not load your wishlist. Please refresh.</p>;
  const shown = dishes.filter((d) => ids.includes(d._id));
  return shown.length ? <DishGrid dishes={shown} /> : <EmptyState title="Your wishlist is empty" href="/menu" action="Browse the menu" />;
}
