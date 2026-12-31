import Image from "next/image";
import Link from "next/link";
import Container from "@/components/Container";
import EmptyState from "@/components/EmptyState";
import { DishGrid } from "@/components/dish/DishCard";
import { siteConfig } from "@/config/site";
import { getBanners, getCategories, getDishes, getSettings } from "@/lib/queries";

export default async function HomePage() {
  const [dishes, categories, banners, settings] = await Promise.all([getDishes(), getCategories(), getBanners(), getSettings()]);
  const special = dishes.find((d) => d._id === settings.dishOfTheDayId && d.available);
  const featured = dishes.filter((d) => d.featured).slice(0, 8);
  const banner = banners[0];
  return (
    <Container className="py-6 space-y-10">
      <section className="relative overflow-hidden rounded-2xl bg-shop_light_pink p-6 sm:p-10 grid md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-shop_dark_green">{banner?.title || siteConfig.tagline}</h1>
          <p className="text-light-color">{banner?.subtitle || siteConfig.description}</p>
          <Link href={banner?.link || "/menu"} className="inline-block rounded-md bg-shop_btn_dark_green px-6 py-3 text-sm font-semibold text-white">
            Order now
          </Link>
        </div>
        {banner?.image && (
          <div className="relative h-52 sm:h-72">
            <Image src={banner.image} alt="" fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover rounded-xl" />
          </div>
        )}
      </section>

      {special && (
        <section aria-labelledby="special" className="rounded-2xl border-2 border-shop_orange bg-white p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p id="special" className="text-xs font-bold uppercase text-shop_orange">Dish of the day</p>
            <h2 className="text-xl font-bold text-shop_dark_green">{special.name}</h2>
          </div>
          <Link href={`/dish/${special.slug}`} className="rounded-full bg-shop_orange px-5 py-2 text-sm font-semibold text-white">View dish</Link>
        </section>
      )}

      {categories.length > 0 && (
        <nav aria-label="Categories" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c._id} href={`/menu?category=${c.slug}`} className="rounded-full border bg-white px-4 py-2 text-sm font-semibold hover:border-shop_light_green hoverEffect">
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-shop_dark_green">{featured.length ? "Popular dishes" : "Our menu"}</h2>
          <Link href="/menu" className="text-sm font-semibold text-shop_light_green">See all</Link>
        </div>
        {dishes.length ? (
          <DishGrid dishes={featured.length ? featured : dishes.slice(0, 8)} />
        ) : (
          <EmptyState title="The menu is being prepared" text="Please check back soon." />
        )}
      </section>
    </Container>
  );
}
