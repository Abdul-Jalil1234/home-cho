import { defineArrayMember, defineField, defineType, type SchemaTypeDefinition } from "sanity";
import { EXPENSE_CATEGORIES, UNITS } from "../../lib/fields";

const s = (name: string) => defineField({ name, type: "string" });
const t = (name: string) => defineField({ name, type: "text" });
const n = (name: string) => defineField({ name, type: "number" });
const b = (name: string) => defineField({ name, type: "boolean" });
const d = (name: string) => defineField({ name, type: "date" });
const dt = (name: string) => defineField({ name, type: "datetime" });
const list = (name: string) => defineField({ name, type: "array", of: [defineArrayMember({ type: "string" })] });
const img = (name: string) => defineField({ name, type: "image", options: { hotspot: true } });
const slug = (source: string) => defineField({ name: "slug", type: "slug", options: { source } });
const ref = (name: string, to: string, weak = false) => defineField({ name, type: "reference", weak, to: [{ type: to }] });
const select = (name: string, values: string[]) => defineField({ name, type: "string", options: { list: values } });
const doc = (name: string, fields: ReturnType<typeof defineField>[]) => defineType({ name, type: "document", fields });

const recipeLine = defineType({ name: "recipeLine", type: "object", fields: [ref("ingredient", "ingredient", true), n("quantity")] });
const orderLine = defineType({
  name: "orderLine", type: "object", fields: [s("dishId"), s("name"), n("quantity"), n("unitPrice"), n("lineTotal")],
});
const historyEntry = defineType({ name: "historyEntry", type: "object", fields: [s("status"), dt("at"), s("by")] });

export const ORDER_STATUSES = ["placed", "preparing", "ready", "completed", "cancelled"];
export const PAYMENT_STATUSES = ["unpaid", "paid", "cancelled", "refunded"];

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    recipeLine, orderLine, historyEntry,
    doc("dish", [
      s("name"), slug("name"), n("price"), ref("category", "category"), t("description"), list("ingredients"), list("allergens"),
      defineField({ name: "images", type: "array", of: [defineArrayMember({ type: "image" })] }),
      defineField({ name: "video", type: "file", options: { accept: "video/mp4,video/webm" } }),
      b("available"), b("featured"),
      defineField({ name: "recipe", type: "array", of: [defineArrayMember({ type: "recipeLine" })] }),
    ]),
    doc("category", [s("name"), slug("name"), t("description")]),
    doc("order", [
      s("orderNumber"), s("clerkUserId"), s("customerName"), s("email"), s("phone"), t("note"),
      defineField({ name: "items", type: "array", of: [defineArrayMember({ type: "orderLine" })] }),
      n("total"), select("method", ["in_person", "bank_transfer"]), s("transferReference"),
      select("status", ORDER_STATUSES), select("paymentStatus", PAYMENT_STATUSES), b("walkIn"),
      s("paidBy"), dt("paidAt"), dt("placedAt"), n("pointsAwarded"),
      defineField({ name: "history", type: "array", of: [defineArrayMember({ type: "historyEntry" })] }),
    ]),
    doc("payment", [
      ref("order", "order", true), s("orderNumber"), s("method"), n("amount"), select("status", PAYMENT_STATUSES),
      dt("createdAt"), dt("confirmedAt"), s("confirmedBy"), s("reference"),
    ]),
    doc("blogPost", [s("title"), slug("title"), t("excerpt"), t("body"), img("image"), d("publishedAt"), b("published")]),
    doc("banner", [s("title"), s("subtitle"), s("link"), img("image"), b("active")]),
    doc("ingredient", [s("name"), select("unit", UNITS), n("quantity"), n("costPerUnit"), n("lowStockLevel"), b("lowAlertSent")]),
    doc("stockMovement", [
      ref("ingredient", "ingredient", true), s("ingredientName"), s("unit"), select("type", ["restock", "issue", "waste", "adjustment"]),
      n("quantity"), n("unitCost"), n("cost"), d("date"), s("note"), s("by"), dt("createdAt"),
    ]),
    doc("utensil", [s("name"), n("cost"), n("quantity"), d("date")]),
    doc("expense", [select("category", EXPENSE_CATEGORIES), n("amount"), d("date"), t("note")]),
    doc("siteSettings", [s("bankName"), s("accountName"), s("accountNumber"), s("pickupLocation"), ref("dishOfTheDay", "dish", true)]),
    doc("customer", [s("clerkUserId"), s("email"), s("name"), s("phone"), b("emailNotifications"), n("points")]),
    doc("notification", [s("recipient"), s("title"), t("message"), s("link"), b("read"), dt("createdAt")]),
    doc("review", [ref("dish", "dish", true), s("clerkUserId"), s("author"), n("rating"), t("comment"), dt("createdAt")]),
  ],
};
