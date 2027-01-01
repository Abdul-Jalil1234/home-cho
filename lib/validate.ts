import { AppError } from "./http.ts";
import { isDayKey } from "./dates.ts";
import { round2 } from "./money.ts";
import type { Field } from "./fields.ts";

export function str(v: unknown, label: string, max = 200, required = false): string {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new AppError(`${label} is required.`);
  if (s.length > max) throw new AppError(`${label} is too long (max ${max} characters).`);
  return s;
}

export function num(v: unknown, label: string, min = 0, max = 10_000_000): number {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  if (!Number.isFinite(n)) throw new AppError(`${label} must be a number.`);
  if (n < min || n > max) throw new AppError(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function oneOf<T extends string>(v: unknown, options: readonly T[], label: string): T {
  if (typeof v === "string" && (options as readonly string[]).includes(v)) return v as T;
  throw new AppError(`${label} is not valid.`);
}

const ID = /^[A-Za-z0-9._-]{1,128}$/;
export function docId(v: unknown, label = "ID"): string {
  if (typeof v === "string" && ID.test(v) && !v.startsWith("drafts.")) return v;
  throw new AppError(`${label} is not valid.`);
}

const imageRef = (v: unknown) => {
  const id = docId(v, "Image");
  if (!id.startsWith("image-")) throw new AppError("Image is not valid.");
  return { _type: "image", _key: crypto.randomUUID(), asset: { _type: "reference", _ref: id } };
};

/** Turn untrusted form values into Sanity document fields. Unknown keys are ignored. */
export function parseFields(fields: Field[], body: Record<string, unknown>): { set: Record<string, unknown>; unset: string[] } {
  const set: Record<string, unknown> = {};
  const unset: string[] = [];
  for (const field of fields) {
    const { name, label, type, required } = field;
    const v = body[name];
    const empty = v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
    if (type === "boolean") { set[name] = v === true; continue; }
    if (empty) {
      if (required) throw new AppError(`${label} is required.`);
      unset.push(name);
      continue;
    }
    switch (type) {
      case "number":
        set[name] = name === "quantity" || name === "lowStockLevel" ? num(v, label, field.min, field.max) : round2(num(v, label, field.min, field.max));
        break;
      case "date":
      case "datetime":
        if (!isDayKey(v)) throw new AppError(`${label} must be a date.`);
        set[name] = v;
        break;
      case "select":
        set[name] = oneOf(v, field.options ?? [], label);
        break;
      case "ref":
        set[name] = { _type: "reference", _ref: docId(v, label) };
        break;
      case "list":
        if (!Array.isArray(v) || v.length > 40) throw new AppError(`${label} is not valid.`);
        set[name] = v.map((x) => str(x, label, 80)).filter(Boolean);
        break;
      case "images":
        if (!Array.isArray(v) || v.length > 6) throw new AppError("Add at most 6 photos.");
        set[name] = v.map(imageRef);
        break;
      case "image":
        set[name] = { _type: "image", asset: imageRef(v).asset };
        break;
      case "video": {
        const id = docId(v, label);
        if (!id.startsWith("file-")) throw new AppError("Video is not valid.");
        set[name] = { _type: "file", asset: { _type: "reference", _ref: id } };
        break;
      }
      case "recipe":
        if (!Array.isArray(v) || v.length > 40) throw new AppError("Recipe is not valid.");
        set[name] = v.map((line: { ingredient?: unknown; quantity?: unknown }) => ({
          _type: "recipeLine",
          _key: crypto.randomUUID(),
          ingredient: { _type: "reference", _ref: docId(line?.ingredient, "Ingredient"), _weak: true },
          quantity: num(line?.quantity, "Recipe quantity", 0),
        }));
        break;
      default: {
        const s = str(v, label, field.max ?? 200, required);
        if (name === "link" && !/^\/(?![/\\])/.test(s)) throw new AppError("Link must start with /.");
        set[name] = s;
      }
    }
  }
  return { set, unset };
}
