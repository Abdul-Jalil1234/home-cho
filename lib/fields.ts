/** Field descriptions shared by the admin forms (client) and input validation (server). */
export type FieldType =
  | "text" | "textarea" | "number" | "boolean" | "date" | "datetime" | "select"
  | "ref" | "list" | "images" | "video" | "image" | "recipe";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  min?: number;
  max?: number;
  options?: string[];
  /** Sanity document type a "ref" field points to. */
  to?: string;
  help?: string;
  /** Can be set when the record is created, never edited afterwards. */
  createOnly?: boolean;
};

export type Resource = {
  docType: string;
  singular: string;
  fields: Field[];
  columns: string[];
  orderBy: string;
  private?: boolean;
  slugFrom?: string;
};

export const EXPENSE_CATEGORIES = ["wages", "transport", "rent", "utilities", "packaging", "maintenance", "other"];
export const UNITS = ["kg", "g", "l", "ml", "pcs", "pack", "bottle", "tin"];

const f = (name: string, label: string, type: FieldType, extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra });

export const ADMIN_RESOURCES: Record<string, Resource> = {
  dishes: {
    docType: "dish", singular: "dish", slugFrom: "name", orderBy: "name asc", columns: ["name", "price", "category", "available", "featured"],
    fields: [
      f("name", "Name", "text", { required: true, max: 80 }),
      f("price", "Price", "number", { required: true, min: 0, max: 100000 }),
      f("category", "Category", "ref", { to: "category", required: true }),
      f("description", "Description", "textarea", { max: 2000 }),
      f("ingredients", "Ingredients (one per line)", "list"),
      f("allergens", "Allergens (one per line)", "list"),
      f("images", "Photos (add 2 or 3)", "images", { help: "JPG, PNG or WebP, up to 4 MB each" }),
      f("video", "Short video", "video", { help: "MP4 or WebM, up to 4 MB" }),
      f("available", "Available", "boolean"),
      f("featured", "Featured", "boolean"),
      f("recipe", "Recipe (optional, cost estimate only)", "recipe"),
    ],
  },
  categories: {
    docType: "category", singular: "category", slugFrom: "name", orderBy: "name asc", columns: ["name", "description"],
    fields: [f("name", "Name", "text", { required: true, max: 60 }), f("description", "Description", "textarea", { max: 300 })],
  },
  blog: {
    docType: "blogPost", singular: "post", slugFrom: "title", orderBy: "publishedAt desc", columns: ["title", "publishedAt", "published"],
    fields: [
      f("title", "Title", "text", { required: true, max: 140 }),
      f("excerpt", "Short summary", "textarea", { max: 300 }),
      f("body", "Body (blank line between paragraphs)", "textarea", { required: true, max: 20000 }),
      f("image", "Cover image", "image"),
      f("publishedAt", "Publish date", "date", { required: true }),
      f("published", "Published", "boolean"),
    ],
  },
  banners: {
    docType: "banner", singular: "banner", orderBy: "_createdAt desc", columns: ["title", "active"],
    fields: [
      f("title", "Title", "text", { required: true, max: 80 }),
      f("subtitle", "Subtitle", "text", { max: 160 }),
      f("link", "Link (starts with /)", "text", { max: 200 }),
      f("image", "Image", "image"),
      f("active", "Show on home page", "boolean"),
    ],
  },
};

export const FINANCE_RESOURCES: Record<string, Resource> = {
  ingredients: {
    docType: "ingredient", singular: "ingredient", private: true, orderBy: "name asc",
    columns: ["name", "quantity", "unit", "costPerUnit", "lowStockLevel"],
    fields: [
      f("name", "Name", "text", { required: true, max: 80 }),
      f("unit", "Unit", "select", { required: true, options: UNITS }),
      f("quantity", "Opening quantity", "number", { required: true, min: 0, createOnly: true, help: "Change stock later with Restock, Issue or Waste" }),
      f("costPerUnit", "Cost per unit", "number", { required: true, min: 0 }),
      f("lowStockLevel", "Low stock level", "number", { required: true, min: 0 }),
    ],
  },
  utensils: {
    docType: "utensil", singular: "utensil or equipment", private: true, orderBy: "date desc", columns: ["name", "cost", "quantity", "date"],
    fields: [
      f("name", "Name", "text", { required: true, max: 80 }),
      f("cost", "Cost of one", "number", { required: true, min: 0 }),
      f("quantity", "Quantity", "number", { required: true, min: 1 }),
      f("date", "Date bought", "date", { required: true }),
    ],
  },
  expenses: {
    docType: "expense", singular: "expense", private: true, orderBy: "date desc", columns: ["date", "category", "amount", "note"],
    fields: [
      f("category", "Category", "select", { required: true, options: EXPENSE_CATEGORIES, help: "Maintenance means repairs and servicing only" }),
      f("amount", "Amount", "number", { required: true, min: 0.01 }),
      f("date", "Date", "date", { required: true }),
      f("note", "Note", "textarea", { max: 500 }),
    ],
  },
};
