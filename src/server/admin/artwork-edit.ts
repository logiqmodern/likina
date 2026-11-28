import { and, asc, eq, inArray, max, sql } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "@/db/client";
import { artists, artworkCategories, artworkImages, artworks, categories, orderItems, priceHistory } from "@/db/schema";
import { parseEurToCents } from "@/domain/pricing";
import { htmlToText, textToHtml } from "@/lib/rich-text";
import { slugify, uniqueSlug } from "@/lib/slug";
import { writeAudit } from "@/server/admin/audit";
import { translateFields } from "@/server/translate";

/*
 * Creating and editing artworks in the admin (§10.2.2). Texts are edited as
 * plain text (src/lib/rich-text.ts). English fields left empty are filled by
 * the Claude API on save when ANTHROPIC_API_KEY is set (§7).
 */

export class ArtworkEditError extends Error {
  constructor(
    public readonly code: "not_found" | "in_order" | "has_orders",
    message: string,
  ) {
    super(message);
    this.name = "ArtworkEditError";
  }
}

const optionalText = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen, { error: `До ${maxLen} знака.` })
    .transform((v) => v || null);

/** "30,5" → 305 mm; empty → null */
const cm = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{1,3}([.,]\d)?$/.test(v), { error: "Въведи размер в сантиметри, напр. 30 или 30,5." })
  .transform((v) => (v === "" ? null : Math.round(Number(v.replace(",", ".")) * 10)))
  .refine((v) => v === null || v > 0, { error: "Размерът трябва да е по-голям от 0." });

export const artworkFormSchema = z.object({
  titleBg: z.string().trim().min(2, { error: "Въведи заглавие." }).max(200, { error: "До 200 знака." }),
  artistId: z.union([z.uuid(), z.literal("")]).transform((v) => v || null),
  kind: z.enum(["original", "print"], { error: "Избери вид." }),
  status: z.enum(["draft", "available", "hidden"], { error: "Избери статус." }),
  categoryIds: z.array(z.uuid()),
  price: z
    .string()
    .trim()
    .refine((v) => v === "" || parseEurToCents(v) !== null, { error: "Въведи цена в евро, напр. 450 или 450,50." })
    .transform((v) => (v === "" ? null : parseEurToCents(v))),
  compareAt: z
    .string()
    .trim()
    .refine((v) => v === "" || parseEurToCents(v) !== null, { error: "Въведи цена в евро." })
    .transform((v) => (v === "" ? null : parseEurToCents(v))),
  width: cm,
  height: cm,
  depth: cm,
  framed: z.enum(["", "yes", "no"]).transform((v) => (v === "" ? null : v === "yes")),
  year: z
    .string()
    .trim()
    .refine((v) => v === "" || /^(19|20)\d{2}$/.test(v), { error: "Въведи година, напр. 2025." })
    .transform((v) => (v === "" ? null : Number(v))),
  stock: z
    .string()
    .trim()
    .refine((v) => /^\d{1,4}$/.test(v), { error: "Въведи брой." })
    .transform(Number),
  techniqueBg: optionalText(300),
  materialsBg: optionalText(300),
  descriptionBg: optionalText(10_000),
  titleEn: optionalText(200),
  techniqueEn: optionalText(300),
  materialsEn: optionalText(300),
  descriptionEn: optionalText(10_000),
  retranslate: z.boolean(),
});

export type ArtworkFormInput = z.input<typeof artworkFormSchema>;
export type ArtworkForm = z.output<typeof artworkFormSchema>;

export function artworkFormFromData(fd: FormData): ArtworkFormInput {
  const s = (k: string) => String(fd.get(k) ?? "");
  return {
    titleBg: s("titleBg"),
    artistId: s("artistId"),
    kind: s("kind") as "original",
    status: s("status") as "draft",
    categoryIds: fd.getAll("categoryIds").map(String),
    price: s("price"),
    compareAt: s("compareAt"),
    width: s("width"),
    height: s("height"),
    depth: s("depth"),
    framed: s("framed") as "",
    year: s("year"),
    stock: s("stock") || "1",
    techniqueBg: s("techniqueBg"),
    materialsBg: s("materialsBg"),
    descriptionBg: s("descriptionBg"),
    titleEn: s("titleEn"),
    techniqueEn: s("techniqueEn"),
    materialsEn: s("materialsEn"),
    descriptionEn: s("descriptionEn"),
    retranslate: fd.get("retranslate") === "on",
  };
}

/** Problems that need a decision, not a fix (shown with „Запиши въпреки това“). */
export function artworkWarnings(f: ArtworkForm): string[] {
  const w: string[] = [];
  if (f.status === "available" && f.price === null) w.push("Творбата е „Налична“, но няма цена — ще се показва „Цена при запитване“ и няма да може да се купи.");
  if (f.compareAt !== null && f.price !== null && f.compareAt <= f.price) w.push("Старата (зачертана) цена трябва да е по-висока от новата.");
  if (f.compareAt !== null) w.push("Зачертаната цена трябва да е най-ниската цена от последните 30 дни (закон за защита на потребителите). Потвърди, че е така.");
  return w;
}

export async function getArtworkForEdit(db: Database, id: string) {
  const [a] = await db.select().from(artworks).where(eq(artworks.id, id));
  if (!a) return null;
  const [images, cats] = await Promise.all([
    db
      .select({ id: artworkImages.id, mediaId: artworkImages.mediaId, altBg: artworkImages.altBg, sortOrder: artworkImages.sortOrder })
      .from(artworkImages)
      .where(eq(artworkImages.artworkId, id))
      .orderBy(asc(artworkImages.sortOrder)),
    db.select({ id: artworkCategories.categoryId }).from(artworkCategories).where(eq(artworkCategories.artworkId, id)),
  ]);
  return {
    ...a,
    images,
    categoryIds: cats.map((c) => c.id),
    descriptionBgText: htmlToText(a.descriptionBg),
    descriptionEnText: htmlToText(a.descriptionEn),
  };
}

export async function editOptions(db: Database) {
  const [artistRows, categoryRows] = await Promise.all([
    db.select({ id: artists.id, name: artists.nameBg }).from(artists).orderBy(asc(artists.sortOrder)),
    db.select({ id: categories.id, name: categories.nameBg }).from(categories).orderBy(asc(categories.sortOrder)),
  ]);
  return { artists: artistRows, categories: categoryRows };
}

async function englishFor(f: ArtworkForm, translate: typeof translateFields | null) {
  const descriptionEnHtml = f.descriptionEn ? textToHtml(f.descriptionEn) : null;
  const en = { titleEn: f.titleEn, techniqueEn: f.techniqueEn, materialsEn: f.materialsEn, descriptionEn: descriptionEnHtml };
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!translate || !apiKey) return { ...en, translated: false };
  const source = { title: f.titleBg, technique: f.techniqueBg, materials: f.materialsBg, description: f.descriptionBg ? textToHtml(f.descriptionBg) : null };
  const need = Object.fromEntries(
    (Object.entries(source) as Array<[keyof typeof source, string | null]>).filter(([k, v]) => v && (f.retranslate || !en[`${k}En` as keyof typeof en])),
  );
  if (Object.keys(need).length === 0) return { ...en, translated: false };
  const out = await translate(need, "bg>en", { apiKey, model: process.env.ANTHROPIC_MODEL?.trim() || undefined }).catch(() => null);
  if (!out) return { ...en, translated: false };
  return {
    titleEn: out.title ?? en.titleEn,
    techniqueEn: out.technique ?? en.techniqueEn,
    materialsEn: out.materials ?? en.materialsEn,
    descriptionEn: out.description ?? en.descriptionEn,
    translated: true,
  };
}

/** Creates (id = null) or updates an artwork. Returns its id. */
export async function saveArtwork(
  db: Database,
  actor: string,
  id: string | null,
  f: ArtworkForm,
  opts: { translate?: typeof translateFields | null; now?: Date } = {},
): Promise<{ id: string; translated: boolean }> {
  const now = opts.now ?? new Date();
  const existing = id ? (await db.select().from(artworks).where(eq(artworks.id, id)))[0] : null;
  if (id && !existing) throw new ArtworkEditError("not_found", "Творбата не е намерена.");
  const en = await englishFor(f, opts.translate === undefined ? translateFields : opts.translate);

  // reserved/sold are set by orders and „Продадена“, never by this form
  const status = existing && (existing.status === "sold" || existing.status === "reserved") ? existing.status : f.status;
  const fields = {
    titleBg: f.titleBg,
    artistId: f.artistId,
    kind: f.kind,
    status,
    priceCents: f.price,
    compareAtCents: f.compareAt,
    widthMm: f.width,
    heightMm: f.height,
    depthMm: f.depth,
    framed: f.framed,
    year: f.year,
    stock: f.kind === "original" ? (status === "sold" ? 0 : 1) : f.stock,
    sizeNeedsCheck: false,
    techniqueBg: f.techniqueBg,
    materialsBg: f.materialsBg,
    descriptionBg: f.descriptionBg ? textToHtml(f.descriptionBg) : null,
    titleEn: en.titleEn,
    techniqueEn: en.techniqueEn,
    materialsEn: en.materialsEn,
    descriptionEn: en.descriptionEn,
    publishedAt: existing?.publishedAt ?? (status === "available" ? now : null),
  };

  return db.transaction(async (tx) => {
    let artworkId: string;
    if (existing) {
      const slugEn = en.titleEn && en.titleEn !== existing.titleEn && existing.slugEn === existing.slug ? await freeSlug(tx, slugify(en.titleEn), existing.id) : existing.slugEn;
      await tx.update(artworks).set({ ...fields, slugEn, publishedAt: fields.publishedAt ?? (status === "available" ? now : null) }).where(eq(artworks.id, existing.id));
      artworkId = existing.id;
      if (existing.priceCents !== f.price || existing.compareAtCents !== f.compareAt) {
        await tx.insert(priceHistory).values({ artworkId, priceCents: f.price, compareAtCents: f.compareAt, changedBy: actor, changedAt: now });
      }
    } else {
      const slug = await freeSlug(tx, slugify(f.titleBg) || "tvorba", null);
      const slugEn = en.titleEn ? await freeSlug(tx, slugify(en.titleEn), null, slug) : slug;
      const [row] = await tx.insert(artworks).values({ ...fields, slug, slugEn }).returning({ id: artworks.id });
      artworkId = row!.id;
      await tx.insert(priceHistory).values({ artworkId, priceCents: f.price, compareAtCents: f.compareAt, changedBy: actor, changedAt: now });
    }
    await tx.delete(artworkCategories).where(eq(artworkCategories.artworkId, artworkId));
    if (f.categoryIds.length) await tx.insert(artworkCategories).values(f.categoryIds.map((categoryId) => ({ artworkId, categoryId })));
    await writeAudit(tx, { actor, action: existing ? "artwork.update" : "artwork.create", entity: "artwork", entityId: artworkId, diff: { title: f.titleBg, status, price: f.price } });
    return { id: artworkId, translated: en.translated };
  });
}

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** A slug not used by another artwork (BG or EN). */
async function freeSlug(tx: Tx, base: string, selfId: string | null, alsoTaken?: string): Promise<string> {
  const rows = await tx
    .select({ id: artworks.id, slug: artworks.slug, slugEn: artworks.slugEn })
    .from(artworks)
    .where(sql`${artworks.slug} LIKE ${`${base}%`} OR ${artworks.slugEn} LIKE ${`${base}%`}`);
  const taken = new Set(rows.filter((r) => r.id !== selfId).flatMap((r) => [r.slug, r.slugEn]));
  if (alsoTaken) taken.add(alsoTaken);
  return uniqueSlug(base || "tvorba", taken);
}

// ── Photos ───────────────────────────────────────────────

export async function addArtworkImage(db: Database, artworkId: string, mediaId: string, altBg: string): Promise<void> {
  const [{ top }] = (await db.select({ top: max(artworkImages.sortOrder) }).from(artworkImages).where(eq(artworkImages.artworkId, artworkId))) as [{ top: number | null }];
  await db.insert(artworkImages).values({ artworkId, mediaId, altBg, sortOrder: (top ?? -1) + 1 }).onConflictDoNothing();
}

/** Moves a photo one place up or down (the first photo is the cover). */
export async function moveArtworkImage(db: Database, imageId: string, direction: -1 | 1): Promise<void> {
  await db.transaction(async (tx) => {
    const [img] = await tx.select().from(artworkImages).where(eq(artworkImages.id, imageId));
    if (!img) return;
    const list = await tx.select({ id: artworkImages.id }).from(artworkImages).where(eq(artworkImages.artworkId, img.artworkId)).orderBy(asc(artworkImages.sortOrder), asc(artworkImages.createdAt));
    const i = list.findIndex((x) => x.id === imageId);
    const j = i + direction;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j]!, list[i]!];
    for (const [n, row] of list.entries()) await tx.update(artworkImages).set({ sortOrder: n }).where(eq(artworkImages.id, row.id));
  });
}

export async function updateArtworkImageAlt(db: Database, imageId: string, altBg: string): Promise<void> {
  await db.update(artworkImages).set({ altBg, altEn: null }).where(eq(artworkImages.id, imageId));
}

export async function removeArtworkImage(db: Database, imageId: string): Promise<void> {
  await db.delete(artworkImages).where(eq(artworkImages.id, imageId));
}

// ── Status shortcuts ─────────────────────────────────────

/** A sold-offline original goes back on sale (e.g. marked by mistake). */
export async function relistArtwork(db: Database, actor: string, id: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [a] = await tx.select({ status: artworks.status }).from(artworks).where(eq(artworks.id, id)).for("update");
    if (!a) throw new ArtworkEditError("not_found", "Творбата не е намерена.");
    const [active] = await tx.select({ id: orderItems.id }).from(orderItems).where(and(eq(orderItems.artworkId, id), eq(orderItems.holdsStock, true))).limit(1);
    if (active) throw new ArtworkEditError("in_order", "Творбата е в активна поръчка — промени поръчката.");
    await tx.update(artworks).set({ status: "available", soldAt: null, soldOffline: false, stock: sql`GREATEST(${artworks.stock}, 1)` }).where(eq(artworks.id, id));
    await writeAudit(tx, { actor, action: "artwork.relist", entity: "artwork", entityId: id, diff: { from: a.status } });
  });
}

/** Deletes an artwork that was never ordered (a mistake, a duplicate). Ordered ones are hidden instead. */
export async function deleteArtwork(db: Database, actor: string, id: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [used] = await tx.select({ id: orderItems.id }).from(orderItems).where(inArray(orderItems.artworkId, [id])).limit(1);
    if (used) throw new ArtworkEditError("has_orders", "Творбата има поръчки и не може да се изтрие — направи я „Скрита“.");
    await tx.delete(artworks).where(eq(artworks.id, id));
    await writeAudit(tx, { actor, action: "artwork.delete", entity: "artwork", entityId: id, diff: null });
  });
}
