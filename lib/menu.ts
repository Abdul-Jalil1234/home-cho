import type { Dish } from "./types";

export type MenuQuery = { q?: string; category?: string; min?: string; max?: string; availability?: string; sort?: string };

export function filterDishes(dishes: Dish[], query: MenuQuery): Dish[] {
  const q = query.q?.trim().toLowerCase();
  const min = query.min ? Number(query.min) : NaN;
  const max = query.max ? Number(query.max) : NaN;
  const list = dishes.filter(
    (d) =>
      (!q || [d.name, d.description, ...(d.ingredients ?? [])].join(" ").toLowerCase().includes(q)) &&
      (!query.category || d.category?.slug === query.category) &&
      (Number.isNaN(min) || d.price >= min) &&
      (Number.isNaN(max) || d.price <= max) &&
      (query.availability !== "available" || d.available) &&
      (query.availability !== "soldout" || !d.available)
  );
  if (query.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (query.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (query.sort === "featured") list.sort((a, b) => Number(b.featured) - Number(a.featured));
  return list;
}
