import { asc, eq } from "drizzle-orm";
import type { Database } from "@/db/client";
import { reviews } from "@/db/schema";
import { writeAudit } from "./audit";

/* Customer reviews shown on the site (text + name only — no invented stars). */

export function listAllReviews(db: Database) {
  return db.select().from(reviews).orderBy(asc(reviews.sortOrder), asc(reviews.createdAt));
}

export interface ReviewInput {
  authorName: string;
  textBg: string;
  textEn: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export async function saveReview(db: Database, actor: string, id: string | null, input: ReviewInput): Promise<string> {
  return db.transaction(async (tx) => {
    let rid = id;
    if (rid) {
      const r = await tx.update(reviews).set(input).where(eq(reviews.id, rid)).returning({ id: reviews.id });
      if (!r.length) throw new Error("review not found");
    } else {
      const [r] = await tx.insert(reviews).values(input).returning({ id: reviews.id });
      rid = r!.id;
    }
    await writeAudit(tx, { actor, action: id ? "review.update" : "review.create", entity: "review", entityId: rid, diff: { ...input } });
    return rid;
  });
}

export async function deleteReview(db: Database, actor: string, id: string): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.delete(reviews).where(eq(reviews.id, id));
    await writeAudit(tx, { actor, action: "review.delete", entity: "review", entityId: id, diff: {} });
  });
}
