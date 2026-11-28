import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { artworkCategories, artworks, categories, priceHistory } from "@/db/schema";
import { createTestDb, hasDatabase, resetDb } from "@/test/db";
import { createOrder } from "@/server/shop/orders";
import { DEFAULT_SETTINGS } from "@/domain/settings";
import { artworkFormSchema, artworkWarnings, deleteArtwork, relistArtwork, saveArtwork, type ArtworkFormInput } from "./artwork-edit";
import { markSoldOffline } from "@/server/shop/orders";

describe.skipIf(!hasDatabase)("artwork editing (Postgres)", () => {
  const { db, pool } = hasDatabase ? createTestDb() : ({} as ReturnType<typeof createTestDb>);
  beforeEach(async () => {
    await resetDb(db);
  });
  afterAll(async () => {
    await pool?.end();
  });

  const base: ArtworkFormInput = {
    titleBg: "Св. Николай Чудотворец",
    artistId: "",
    kind: "original",
    status: "available",
    categoryIds: [],
    price: "450",
    compareAt: "",
    width: "30,5",
    height: "40",
    depth: "",
    framed: "yes",
    year: "",
    stock: "1",
    techniqueBg: "яйчна темпера",
    materialsBg: "",
    descriptionBg: "Ръчно рисувана.\n\n- 23 К злато",
    titleEn: "",
    techniqueEn: "",
    materialsEn: "",
    descriptionEn: "",
    retranslate: false,
  };
  const form = (over: Partial<ArtworkFormInput> = {}) => artworkFormSchema.parse({ ...base, ...over });

  it("validates the form in Bulgarian and parses euros and centimetres", () => {
    expect(artworkFormSchema.safeParse({ ...base, price: "45 лв" }).error?.issues[0]?.message).toMatch(/евро/);
    expect(artworkFormSchema.safeParse({ ...base, width: "abc" }).error?.issues[0]?.message).toMatch(/сантиметри/);
    expect(form()).toMatchObject({ price: 45_000, width: 305, height: 400, depth: null, framed: true });
    expect(artworkWarnings(form({ price: "" }))).toHaveLength(1);
  });

  it("creates with a slug, categories and price history; updates log a price change", async () => {
    const [cat] = await db.insert(categories).values({ slug: "ikoni", slugEn: "icons", nameBg: "Икони", nameEn: "Icons" }).returning();
    const { id } = await saveArtwork(db, "owner@likina.com", null, form({ categoryIds: [cat!.id] }), { translate: null });
    const [a] = await db.select().from(artworks).where(eq(artworks.id, id));
    expect(a).toMatchObject({ slug: "sv-nikolay-chudotvorets", status: "available", priceCents: 45_000, sizeNeedsCheck: false, descriptionBg: "<p>Ръчно рисувана.</p>\n<ul><li>23 К злато</li></ul>" });
    expect(a!.publishedAt).not.toBeNull();
    expect(await db.select().from(artworkCategories)).toHaveLength(1);

    await saveArtwork(db, "owner@likina.com", id, form({ price: "420", categoryIds: [] }), { translate: null });
    expect((await db.select().from(priceHistory)).map((p) => p.priceCents)).toEqual([45_000, 42_000]);
    expect(await db.select().from(artworkCategories)).toHaveLength(0);

    const second = await saveArtwork(db, "owner@likina.com", null, form(), { translate: null });
    expect((await db.select().from(artworks).where(eq(artworks.id, second.id)))[0]!.slug).toBe("sv-nikolay-chudotvorets-2");
  });

  it("fills empty English fields with the translator, keeps the ones typed by hand", async () => {
    process.env.ANTHROPIC_API_KEY = "test";
    try {
      const fake = async (f: Record<string, string | null | undefined>) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, `EN:${v}`]));
      const { id, translated } = await saveArtwork(db, "x", null, form({ titleEn: "St Nicholas" }), { translate: fake as never });
      const [a] = await db.select().from(artworks).where(eq(artworks.id, id));
      expect(translated).toBe(true);
      expect(a).toMatchObject({ titleEn: "St Nicholas", techniqueEn: "EN:яйчна темпера", slugEn: "st-nicholas" });
      expect(a!.descriptionEn).toContain("EN:<p>");
    } finally {
      delete process.env.ANTHROPIC_API_KEY;
    }
  });

  it("the form never changes sold/reserved; relist and delete follow the orders", async () => {
    const { id } = await saveArtwork(db, "x", null, form(), { translate: null });
    await markSoldOffline(db, id, "x");
    await saveArtwork(db, "x", id, form({ status: "available" }), { translate: null });
    expect((await db.select().from(artworks).where(eq(artworks.id, id)))[0]!.status).toBe("sold");
    await relistArtwork(db, "x", id);
    expect((await db.select().from(artworks).where(eq(artworks.id, id)))[0]).toMatchObject({ status: "available", soldOffline: false });

    const r = await createOrder(db, { items: [{ artworkId: id, qty: 1 }], customerName: "А Б", email: "a@b.bg", phone: "+359887000000", deliveryMethod: "econt_office", delivery: {}, paymentMethod: "cod", locale: "bg", marketingConsent: false }, DEFAULT_SETTINGS);
    expect(r.ok).toBe(true);
    await expect(relistArtwork(db, "x", id)).rejects.toMatchObject({ code: "in_order" });
    await expect(deleteArtwork(db, "x", id)).rejects.toMatchObject({ code: "has_orders" });
    const { id: draft } = await saveArtwork(db, "x", null, form({ status: "draft" }), { translate: null });
    await deleteArtwork(db, "x", draft);
    expect(await db.select().from(artworks).where(eq(artworks.id, draft))).toHaveLength(0);
  });
});
