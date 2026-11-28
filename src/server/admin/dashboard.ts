import { sql } from "drizzle-orm";
import type { Database } from "@/db/client";

/* §10.2.1: the admin start page — what needs attention today. One round trip. */

export interface DashboardCounts {
  toProcess: number;
  shippedOpen: number;
  awaitingPayment: number;
  newInquiries: number;
  available: number;
  sizeCheck: number;
  missingEn: number;
  monthOrders: number;
  monthCents: number;
  emailFailed: number;
}

export async function dashboardCounts(db: Database): Promise<DashboardCounts> {
  const month = sql`date_trunc('month', now() AT TIME ZONE 'Europe/Sofia')`;
  const rows = await db.execute<Record<keyof DashboardCounts, string | number>>(sql`
    SELECT
      (SELECT count(*) FROM orders WHERE status IN ('paid','confirmed')) AS "toProcess",
      (SELECT count(*) FROM orders WHERE status = 'shipped') AS "shippedOpen",
      (SELECT count(*) FROM orders WHERE status = 'pending_payment') AS "awaitingPayment",
      (SELECT count(*) FROM inquiries WHERE status = 'new') AS "newInquiries",
      (SELECT count(*) FROM artworks WHERE status = 'available') AS "available",
      (SELECT count(*) FROM artworks WHERE size_needs_check AND status IN ('available','draft','hidden')) AS "sizeCheck",
      (SELECT count(*) FROM artworks WHERE status = 'available' AND (title_en IS NULL OR title_en = '')) AS "missingEn",
      (SELECT count(*) FROM orders WHERE status IN ('paid','confirmed','shipped','delivered','completed')
         AND (created_at AT TIME ZONE 'Europe/Sofia') >= ${month}) AS "monthOrders",
      (SELECT coalesce(sum(total_cents),0) FROM orders WHERE status IN ('paid','confirmed','shipped','delivered','completed')
         AND (created_at AT TIME ZONE 'Europe/Sofia') >= ${month}) AS "monthCents",
      (SELECT count(*) FROM email_messages WHERE status = 'failed' AND created_at > now() - interval '14 days') AS "emailFailed"
  `);
  const r = rows.rows[0] ?? {};
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v)])) as unknown as DashboardCounts;
}
