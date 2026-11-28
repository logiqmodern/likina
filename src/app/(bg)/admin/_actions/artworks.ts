"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { type ActionResult, formString, MANAGER_ROLES, runAdminAction, zodFieldErrors } from "@/server/admin/action-result";
import {
  addArtworkImage,
  ArtworkEditError,
  artworkFormFromData,
  artworkFormSchema,
  artworkWarnings,
  deleteArtwork,
  moveArtworkImage,
  relistArtwork,
  removeArtworkImage,
  saveArtwork,
  updateArtworkImageAlt,
} from "@/server/admin/artwork-edit";
import { markSoldOffline, SoldOfflineError } from "@/server/shop/orders";

/* Artworks in the admin (§10.2.2). Every change refreshes the public catalogue. */

const ROLES = { roles: MANAGER_ROLES };
const uuid = z.uuid();

function changed() {
  updateTag(CACHE_TAGS.catalog);
  refresh();
}

function editError(error: unknown): ActionResult {
  if (error instanceof ArtworkEditError) return { ok: false, message: error.message };
  if (error instanceof SoldOfflineError) {
    const m = { not_found: "Творбата не е намерена.", in_order: "Творбата е в активна поръчка.", already_sold: "Творбата вече е продадена.", not_original: "За арт принт намали наличността." };
    return { ok: false, message: m[error.code] };
  }
  throw error;
}

/** Create (no id) or save an artwork. New artworks open their edit page (to add photos). */
export async function saveArtworkAction(_prev: ActionResult<{ id: string }> | null, fd: FormData): Promise<ActionResult<{ id: string }>> {
  let createdId: string | null = null;
  const result = await runAdminAction<{ id: string }>(ROLES, async ({ db, actor }) => {
    const id = formString(fd, "id") || null;
    if (id && !uuid.safeParse(id).success) return { ok: false, message: "Творбата не е намерена." };
    const parsed = artworkFormSchema.safeParse(artworkFormFromData(fd));
    if (!parsed.success) return { ok: false, message: "Провери маркираните полета.", fieldErrors: zodFieldErrors(parsed.error) };
    const warnings = artworkWarnings(parsed.data);
    if (warnings.length && fd.get("acceptWarnings") !== "true") return { ok: false, message: "Провери предупрежденията.", warnings };
    try {
      const saved = await saveArtwork(db, actor, id, parsed.data);
      changed();
      if (!id) createdId = saved.id;
      return { ok: true, data: { id: saved.id }, message: saved.translated ? "Запазено. Английският текст е преведен автоматично." : "Запазено." };
    } catch (error) {
      return editError(error) as ActionResult<{ id: string }>;
    }
  });
  if (createdId) redirect(`/admin/tvorbi/${createdId}?nova=1`);
  return result;
}

/** Attaches an uploaded image (from the upload queue) to the artwork. */
export async function attachImageAction(artworkId: string, mediaId: string, alt: string): Promise<ActionResult> {
  return runAdminAction<null>(ROLES, async ({ db }) => {
    if (!uuid.safeParse(artworkId).success || !uuid.safeParse(mediaId).success || !alt.trim()) return { ok: false, message: "Снимката не е добавена." };
    await addArtworkImage(db, artworkId, mediaId, alt.trim().slice(0, 300));
    changed();
    return { ok: true, data: null };
  });
}

/** Photo buttons: up / down / remove / save alt (field `op`). */
export async function imageAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return runAdminAction<null>(ROLES, async ({ db }) => {
    const id = formString(fd, "imageId");
    if (!uuid.safeParse(id).success) return { ok: false, message: "Снимката не е намерена." };
    const op = formString(fd, "op");
    if (op === "up" || op === "down") await moveArtworkImage(db, id, op === "up" ? -1 : 1);
    else if (op === "remove") await removeArtworkImage(db, id);
    else if (op === "alt") {
      const alt = formString(fd, "alt");
      if (!alt) return { ok: false, message: "Описанието е задължително.", fieldErrors: { alt: "Опиши какво има на снимката." } };
      await updateArtworkImageAlt(db, id, alt.slice(0, 300));
    } else return { ok: false, message: "Непознато действие." };
    changed();
    return { ok: true, data: null, message: op === "alt" ? "Описанието е запазено." : undefined };
  });
}

/** „Продадена (извън сайта)“, „Върни в продажба“, „Изтрий“ (field `op`). */
export async function artworkStatusAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  let deleted = false;
  const result = await runAdminAction<null>(ROLES, async ({ db, actor }) => {
    const id = formString(fd, "id");
    if (!uuid.safeParse(id).success) return { ok: false, message: "Творбата не е намерена." };
    const op = formString(fd, "op");
    try {
      if (op === "sold") await markSoldOffline(db, id, actor);
      else if (op === "relist") await relistArtwork(db, actor, id);
      else if (op === "delete") {
        await deleteArtwork(db, actor, id);
        deleted = true;
      } else return { ok: false, message: "Непознато действие." };
    } catch (error) {
      return editError(error);
    }
    changed();
    return { ok: true, data: null, message: op === "sold" ? "Маркирана като продадена." : "Творбата отново е в продажба." };
  });
  if (deleted) redirect("/admin/tvorbi?iztrita=1");
  return result;
}
