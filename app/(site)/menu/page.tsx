import { Suspense } from "react";
import type { Metadata } from "next";
import Container from "@/components/Container";
import EmptyState from "@/components/EmptyState";
import { DishGrid } from "@/components/dish/DishCard";
import MenuFilters from "@/components/dish/MenuFilters";
import { filterDishes, type MenuQuery } from "@/lib/menu";
import { getCategories, getDishes } from "@/lib/queries";

export const metadata: Metadata = { title: "Menu" };

export default async function MenuPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const query = Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === "string")) as MenuQuery;
  const [dishes, categories] = await Promise.all([getDishes(), getCategories()]);
  const list = filterDishes(dishes, query);
  return (
    <Container className="py-8 space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Menu</h1>
      <Suspense>
        <MenuFilters categories={categories} />
      </Suspense>
      <p aria-live="polite" className="text-sm text-light-color">{list.length} {list.length === 1 ? "dish" : "dishes"}</p>
      {list.length ? <DishGrid dishes={list} /> : <EmptyState title="No dishes match" text="Try removing a filter." href="/menu" action="Clear filters" />}
    </Container>
  );
}
