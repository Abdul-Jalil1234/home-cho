/**
 * Seeds categories, 8 dishes, ingredients and 2 blog posts.
 * Run: pnpm seed (dry run: pnpm seed:dry). Uses fixed IDs and createIfNotExists,
 * so it never overwrites or deletes anything you have edited.
 */
import { createClient } from "@sanity/client";

const dry = process.argv.includes("--dry-run");
const slug = (s) => ({ _type: "slug", current: s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") });
const ref = (id) => ({ _type: "reference", _ref: id });

const categories = [["mains", "Mains"], ["snacks", "Snacks"], ["drinks", "Drinks"]].map(([id, name]) => ({
  _id: `category-${id}`, _type: "category", name, slug: slug(name),
}));

const dishes = [
  ["Chicken Fried Rice", 120, "mains", ["Rice", "Chicken", "Egg", "Spring onion"], ["Egg", "Soy"]],
  ["Vegetable Fried Noodles", 100, "mains", ["Noodles", "Cabbage", "Carrot"], ["Gluten", "Soy"]],
  ["Chicken Curry and Rice", 140, "mains", ["Chicken", "Tomato", "Onion", "Rice"], []],
  ["Vegetable Biryani", 110, "mains", ["Rice", "Potato", "Spices"], ["Dairy"]],
  ["Chicken Boulettes", 80, "snacks", ["Chicken", "Flour", "Garlic"], ["Gluten", "Soy"]],
  ["Gateaux Piments", 50, "snacks", ["Split peas", "Chilli", "Onion"], []],
  ["Alouda", 60, "drinks", ["Milk", "Basil seeds", "Syrup"], ["Dairy"]],
  ["Fresh Lemonade", 45, "drinks", ["Lemon", "Sugar", "Water"], []],
].map(([name, price, cat, ingredients, allergens]) => ({
  _id: `dish-${slug(name).current}`, _type: "dish", name, price, slug: slug(name), category: ref(`category-${cat}`),
  description: `${name}, prepared fresh at Home Cho.`, ingredients, allergens, available: true, featured: price >= 110,
}));

const ingredients = [
  ["Rice", "kg", 20, 55, 5], ["Chicken", "kg", 10, 190, 3], ["Noodles", "pack", 30, 35, 8], ["Eggs", "pcs", 60, 8, 12],
  ["Cooking oil", "l", 10, 90, 2], ["Onion", "kg", 8, 45, 2], ["Milk", "l", 12, 60, 3], ["Takeaway boxes", "pcs", 200, 5, 50],
].map(([name, unit, quantity, costPerUnit, lowStockLevel]) => ({
  _id: `private.ingredient.${slug(name).current}`, _type: "ingredient", name, unit, quantity, costPerUnit, lowStockLevel,
}));

const today = new Date().toISOString().slice(0, 10);
const posts = [
  ["Welcome to Home Cho", "You can now order online.", "Browse the menu, place your order and collect it on campus.\n\nPay at the counter or by bank transfer."],
  ["How ordering works", "Three steps from menu to meal.", "Add dishes to your cart and check out.\n\nWe tell you when your order is being prepared and when it is ready."],
].map(([title, excerpt, body]) => ({
  _id: `blogPost-${slug(title).current}`, _type: "blogPost", title, slug: slug(title), excerpt, body, publishedAt: today, published: true,
}));

const docs = [...categories, ...dishes, ...ingredients, ...posts];
if (dry) {
  for (const d of docs) console.log(d._type.padEnd(12), d.name ?? d.title);
  process.exit(0);
}

const { NEXT_PUBLIC_SANITY_PROJECT_ID: projectId, NEXT_PUBLIC_SANITY_DATASET: dataset, SANITY_API_TOKEN: token } = process.env;
if (!projectId || !dataset || !token) {
  console.error("Set NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and SANITY_API_TOKEN in .env.local");
  process.exit(1);
}
const client = createClient({ projectId, dataset, token, apiVersion: "2024-11-09", useCdn: false });
const tx = client.transaction();
for (const d of docs) tx.createIfNotExists(d);
await tx.commit();
console.log(`Seeded ${docs.length} documents (existing ones were left unchanged).`);
