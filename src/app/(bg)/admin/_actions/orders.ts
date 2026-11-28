"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { ORDER_STATUSES, OrderTransitionError } from "@/domain/orders";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { type ActionResult, formString, MANAGER_ROLES, runAdminAction } from "@/server/admin/action-result";
import { changeOrderStatus, updateOrderNotes } from "@/server/admin/orders";
import { deliverSoon } from "@/server/email/kick";

const ROLES = { roles: MANAGER_ROLES };
const uuid = z.uuid();

export async function orderStatusAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return runAdminAction<null>(ROLES, async ({ db, actor }) => {
    const id = formString(fd, "id");
    const to = z.enum(ORDER_STATUSES).safeParse(formString(fd, "to"));
    if (!uuid.safeParse(id).success || !to.success) return { ok: false, message: "Непознато действие." };
    try {
      deliverSoon(await changeOrderStatus(db, actor, id, to.data));
    } catch (error) {
      if (error instanceof OrderTransitionError) return { ok: false, message: "Тази стъпка не е позволена за поръчката. Презареди страницата." };
      throw error;
    }
    // cancelling frees the artworks → the shop changes
    updateTag(CACHE_TAGS.catalog);
    refresh();
    return { ok: true, data: null, message: "Статусът е сменен." };
  });
}

export async function orderNotesAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return runAdminAction<null>(ROLES, async ({ db, actor }) => {
    const id = formString(fd, "id");
    if (!uuid.safeParse(id).success) return { ok: false, message: "Поръчката не е намерена." };
    const notes = formString(fd, "notesInternal").slice(0, 4000) || null;
    const econt = formString(fd, "econtShipmentNumber").replace(/\s+/g, "").slice(0, 40) || null;
    if (econt && !/^[0-9A-Za-z-]+$/.test(econt)) return { ok: false, message: "Провери номера.", fieldErrors: { econtShipmentNumber: "Само цифри и букви." } };
    if (!(await updateOrderNotes(db, actor, id, { notesInternal: notes, econtShipmentNumber: econt }))) return { ok: false, message: "Поръчката не е намерена." };
    refresh();
    return { ok: true, data: null, message: "Запазено." };
  });
}
