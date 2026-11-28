import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { artworks, emailMessages, orders } from "@/db/schema";
import { DEFAULT_SETTINGS } from "@/domain/settings";
import { createOrder } from "@/server/shop/orders";
import { createTestDb, hasDatabase, resetDb } from "@/test/db";
import { saveArtwork, artworkFormSchema } from "./artwork-edit";
import { dashboardCounts } from "./dashboard";
import { changeOrderStatus, getOrderForAdmin, listOrders, updateOrderNotes } from "./orders";

describe.skipIf(!hasDatabase)("admin orders (Postgres)", () => {
  const { db, pool } = hasDatabase ? createTestDb() : ({} as ReturnType<typeof createTestDb>);
  beforeEach(async () => {
    await resetDb(db);
  });
  afterAll(async () => {
    await pool?.end();
  });

  async function codOrder() {
    const f = artworkFormSchema.parse({ titleBg: "Икона", artistId: "", kind: "original", status: "available", categoryIds: [], price: "300", compareAt: "", width: "20", height: "30", depth: "", framed: "", year: "", stock: "1", techniqueBg: "", materialsBg: "", descriptionBg: "", titleEn: "", techniqueEn: "", materialsEn: "", descriptionEn: "", retranslate: false });
    const { id: artworkId } = await saveArtwork(db, "x", null, f, { translate: null });
    const r = await createOrder(db, { items: [{ artworkId, qty: 1 }], customerName: "Мария", email: "m@b.bg", phone: "+359887000000", deliveryMethod: "econt_office", delivery: { city: "София" }, paymentMethod: "cod", locale: "bg", marketingConsent: false }, DEFAULT_SETTINGS);
    if (!r.ok) throw new Error("order failed");
    return { orderId: r.orderId, artworkId };
  }

  it("lists by tab, searches, ships with the Econt number and e-mails the customer once", async () => {
    const { orderId } = await codOrder();
    expect((await listOrders(db, { tab: "" })).total).toBe(1);
    expect((await listOrders(db, { tab: "", search: "мария" })).total).toBe(1);
    expect((await listOrders(db, { tab: "izprateni" })).total).toBe(0);
    expect((await getOrderForAdmin(db, orderId))!.next).toContain("shipped");

    expect(await updateOrderNotes(db, "x", orderId, { notesInternal: "обадих се", econtShipmentNumber: "1051234567" })).toBe(true);
    expect(await changeOrderStatus(db, "x", orderId, "shipped")).toHaveLength(1);
    const [o] = await db.select().from(orders).where(eq(orders.id, orderId));
    expect(o).toMatchObject({ status: "shipped", econtShipmentNumber: "1051234567" });
    expect(o!.shippedAt).not.toBeNull();
    expect((await db.select().from(emailMessages).where(eq(emailMessages.kind, "order_shipped"))).length).toBe(1);
    expect((await dashboardCounts(db)).shippedOpen).toBe(1);
    await expect(changeOrderStatus(db, "x", orderId, "confirmed")).rejects.toThrow();
  });

  it("cancelling returns the original to the shop", async () => {
    const { orderId, artworkId } = await codOrder();
    expect((await dashboardCounts(db)).toProcess).toBe(1);
    await changeOrderStatus(db, "x", orderId, "cancelled");
    expect((await db.select().from(artworks).where(eq(artworks.id, artworkId)))[0]!.status).toBe("available");
    expect((await db.select().from(emailMessages).where(eq(emailMessages.kind, "order_cancelled"))).length).toBe(1);
  });
});
