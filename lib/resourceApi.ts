import "server-only";
import { NextResponse } from "next/server";
import { requireAdmin } from "./adminAuth";
import { db, privateId, publicId } from "./db";
import { AppError, handle, readJson } from "./http";
import { slugify } from "./slug";
import { docId, parseFields } from "./validate";
import type { Resource } from "./fields";

type Ctx = { params: Promise<{ resource: string; id?: string }> };

/** Records that must not be deleted while something still depends on them. */
const DELETE_BLOCKERS: Record<string, [string, string]> = {
  dish: [`count(*[_type == "order" && $id in items[].dishId])`, "This dish appears in orders. Mark it unavailable instead."],
  category: [`count(*[_type == "dish" && category._ref == $id])`, "Dishes still use this category."],
  ingredient: [
    `count(*[_type == "stockMovement" && ingredient._ref == $id]) + count(*[_type == "dish" && $id in recipe[].ingredient._ref])`,
    "This ingredient has stock history or is used in a recipe.",
  ],
};

async function uniqueSlug(docType: string, text: string, ownId: string) {
  const base = slugify(text);
  const taken = await db().fetch<number>(`count(*[_type == $docType && slug.current == $slug && _id != $ownId])`, { docType, slug: base, ownId });
  return { _type: "slug", current: taken ? `${base}-${crypto.randomUUID().slice(0, 4)}` : base };
}

async function options(resource: Resource) {
  const wanted = resource.fields.flatMap((f) => (f.type === "ref" ? [f.to!] : f.type === "recipe" ? ["ingredient"] : []));
  const entries = await Promise.all(
    wanted.map(async (type) => [type, await db().fetch(`*[_type == $type] | order(name asc){_id, name, unit, costPerUnit}`, { type })] as const)
  );
  return Object.fromEntries(entries);
}

/** CRUD handlers for a set of resources. Every method checks requireAdmin first. */
export function resourceHandlers(registry: Record<string, Resource>) {
  const guarded = (ctx: Ctx, fn: (r: Resource, id: string | undefined) => Promise<Response>) =>
    handle(async () => {
      const guard = await requireAdmin();
      if (!guard.ok) return guard.response;
      const { resource, id } = await ctx.params;
      if (!Object.hasOwn(registry, resource)) throw new AppError("Not found.", 404);
      return fn(registry[resource], id ? docId(id) : undefined);
    });

  const ofType = async (r: Resource, id: string) => {
    const found = await db().fetch<number>(`count(*[_id == $id && _type == $type])`, { id, type: r.docType });
    if (!found) throw new AppError("Record not found.", 404);
  };

  return {
    list: (_req: Request, ctx: Ctx) =>
      guarded(ctx, async (r) => {
        const items = await db().fetch(`*[_type == $type] | order(${r.orderBy})[0...500]`, { type: r.docType });
        return NextResponse.json({ items, options: await options(r) });
      }),
    create: (req: Request, ctx: Ctx) =>
      guarded(ctx, async (r) => {
        const body = await readJson(req);
        const { set } = parseFields(r.fields, body);
        const _id = r.private ? privateId(r.docType) : publicId(r.docType);
        if (r.slugFrom) set.slug = await uniqueSlug(r.docType, String(set[r.slugFrom]), _id);
        await db().create({ ...set, _id, _type: r.docType });
        return NextResponse.json({ id: _id }, { status: 201 });
      }),
    update: (req: Request, ctx: Ctx) =>
      guarded(ctx, async (r, id) => {
        await ofType(r, id!);
        const { set, unset } = parseFields(r.fields.filter((f) => !f.createOnly), await readJson(req));
        // Editing keeps the slug, so existing links keep working.
        await db().patch(id!).set(set).unset(unset).commit();
        return NextResponse.json({ ok: true });
      }),
    remove: (_req: Request, ctx: Ctx) =>
      guarded(ctx, async (r, id) => {
        await ofType(r, id!);
        const blocker = DELETE_BLOCKERS[r.docType];
        if (blocker && (await db().fetch<number>(blocker[0], { id }))) throw new AppError(blocker[1], 409);
        await db().delete(id!);
        return NextResponse.json({ ok: true });
      }),
  };
}
