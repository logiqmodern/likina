"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { type ActionResult, formString, MANAGER_ROLES, runAdminAction } from "@/server/admin/action-result";
import { deleteReview, saveReview } from "@/server/admin/reviews";
import { translateFields } from "@/server/translate";

const uuid = z.uuid();

export async function reviewAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return runAdminAction<null>({ roles: MANAGER_ROLES }, async ({ db, actor }) => {
    const id = formString(fd, "id") || null;
    if (id && !uuid.safeParse(id).success) return { ok: false, message: "Отзивът не е намерен." };
    if (fd.get("op") === "delete" && id) {
      await deleteReview(db, actor, id);
    } else {
      const authorName = formString(fd, "authorName").slice(0, 120);
      const textBg = formString(fd, "textBg").slice(0, 3000);
      if (!authorName || !textBg)
        return {
          ok: false,
          message: "Попълни име и текст.",
          fieldErrors: { ...(authorName ? {} : { authorName: "Задължително." }), ...(textBg ? {} : { textBg: "Задължително." }) },
        };
      let textEn = formString(fd, "textEn").slice(0, 3000) || null;
      const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
      if (!textEn && apiKey) {
        try {
          textEn = (await translateFields({ text: textBg }, "bg>en", { apiKey }))?.text ?? null;
        } catch {
          // translation is a convenience — save without it
        }
      }
      const order = Number(formString(fd, "sortOrder"));
      await saveReview(db, actor, id, {
        authorName,
        textBg,
        textEn,
        sortOrder: Number.isInteger(order) ? Math.max(0, Math.min(order, 999)) : 0,
        isPublished: fd.get("isPublished") === "on",
      });
    }
    updateTag(CACHE_TAGS.catalog);
    refresh();
    return { ok: true, data: null, message: "Запазено." };
  });
}
