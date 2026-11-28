import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import type { Database } from "@/db/client";
import { orderItems, orders, orderStatus, payments } from "@/db/schema";
import { nextStatuses, type OrderStatus } from "@/domain/orders";
import { enqueueEmail } from "@/server/email/outbox";
import { transitionOrder } from "@/server/shop/orders";
import { writeAudit } from "./audit";

/* §10.2.3: orders in the admin — list, detail, status steps, notes, Econt number. */

export const ORDER_TABS = {
  "": { label: "За обработка", statuses: ["paid", "confirmed"] },
  izprateni: { label: "Изпратени", statuses: ["shipped", "delivered"] },
  chakat: { label: "Чакат плащане", statuses: ["pending_payment"] },
  zatvoreni: { label: "Приключени", statuses: ["completed", "cancelled", "returned", "refunded", "payment_failed"] },
} as const satisfies Record<string, { label: string; statuses: readonly OrderStatus[] }>;
export type OrderTab = keyof typeof ORDER_TABS;

export async function listOrders(db: Database, q: { tab: OrderTab; search?: string; limit?: number; offset?: number }) {
  const statuses = [...ORDER_TABS[q.tab].statuses];
  const s = q.search?.trim();
  const where = and(
    or(...statuses.map((st) => eq(orders.status, st))),
    s ? or(ilike(orders.number, `%${s}%`), ilike(orders.customerName, `%${s}%`), ilike(orders.email, `%${s}%`), ilike(orders.phone, `%${s}%`)) : undefined,
  );
  const [items, [total], byStatus] = await Promise.all([
    db
      .select({
        id: orders.id,
        number: orders.number,
        status: orders.status,
        customerName: orders.customerName,
        totalCents: orders.totalCents,
        paymentMethod: orders.paymentMethod,
        deliveryMethod: orders.deliveryMethod,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(where)
      .orderBy(desc(orders.createdAt))
      .limit(Math.min(q.limit ?? 50, 200))
      .offset(q.offset ?? 0),
    db.select({ n: count() }).from(orders).where(where),
    db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
  ]);
  const counts = Object.fromEntries(Object.keys(ORDER_TABS).map((t) => [t, 0])) as Record<OrderTab, number>;
  for (const r of byStatus) {
    const tab = (Object.keys(ORDER_TABS) as OrderTab[]).find((t) => (ORDER_TABS[t].statuses as readonly string[]).includes(r.status));
    if (tab !== undefined) counts[tab] += r.n;
  }
  return { items, total: total?.n ?? 0, counts };
}

export async function getOrderForAdmin(db: Database, id: string) {
  const [o] = await db.select().from(orders).where(eq(orders.id, id));
  if (!o) return null;
  const [items, pays] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, id)),
    db.select().from(payments).where(eq(payments.orderId, id)).orderBy(desc(payments.createdAt)),
  ]);
  return { order: o, items, payments: pays, next: nextStatuses(o) };
}

export async function updateOrderNotes(
  db: Database,
  actor: string,
  id: string,
  input: { notesInternal: string | null; econtShipmentNumber: string | null },
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [before] = await tx
      .select({ notesInternal: orders.notesInternal, econtShipmentNumber: orders.econtShipmentNumber })
      .from(orders)
      .where(eq(orders.id, id))
      .for("update");
    if (!before) return false;
    await tx.update(orders).set(input).where(eq(orders.id, id));
    await writeAudit(tx, { actor, action: "order.notes", entity: "order", entityId: id, diff: { before, after: input } });
    return true;
  });
}

/** Status step from the admin + the customer e-mail for shipped / cancelled. Returns queued e-mail ids. */
export async function changeOrderStatus(db: Database, actor: string, id: string, to: OrderStatus, now = new Date()): Promise<string[]> {
  await transitionOrder(db, id, to, actor, now);
  if (to !== "shipped" && to !== "cancelled") return [];
  const [o] = await db.select({ email: orders.email }).from(orders).where(eq(orders.id, id));
  if (!o) return [];
  const kind = to === "shipped" ? "order_shipped" : "order_cancelled";
  const mail = await enqueueEmail(db, { kind, to: o.email, orderId: id, now, dedupeKey: `${kind}:${id}` });
  return mail ? [mail] : [];
}

export const ORDER_STATUS_VALUES = orderStatus.enumValues;
