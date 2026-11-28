"use client";

import { useActionState } from "react";
import { orderNotesAction, orderStatusAction } from "@/app/(bg)/admin/_actions/orders";
import { useSubmitKeepingValues } from "@/components/admin/common/use-keep-values";
import { Button, FormMessage, TextareaField, TextField } from "@/components/admin/forms";

const STEP: Record<string, { label: string; confirm?: string; variant: "primary" | "dark" | "ghost" }> = {
  shipped: { label: "Изпратена", variant: "primary", confirm: "Маркирам като изпратена? Клиентът получава имейл (с номера на пратката, ако е въведен)." },
  delivered: { label: "Доставена", variant: "dark" },
  completed: { label: "Приключи", variant: "dark" },
  cancelled: { label: "Откажи поръчката", variant: "ghost", confirm: "Да откажа ли поръчката? Творбите се връщат в магазина и клиентът получава имейл. Ако е платено с карта — върни сумата в myPOS." },
  returned: { label: "Върната", variant: "ghost", confirm: "Поръчката е върната? Творбите се връщат в магазина." },
  refunded: { label: "Сумата е възстановена", variant: "ghost", confirm: "Сумата е върната на клиента (в myPOS / в брой)?" },
  confirmed: { label: "Потвърди", variant: "primary" },
};

export function OrderStatusButtons({ id, next, pickup }: { id: string; next: string[]; pickup: boolean }) {
  const [state, action, pending] = useActionState(orderStatusAction, null);
  if (next.length === 0) return <p className="text-[15px] text-muted">Няма следващи стъпки.</p>;
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap gap-2">
        {next.map((to) => {
          const s = STEP[to] ?? { label: to, variant: "ghost" as const };
          const label = to === "shipped" && pickup ? "Готова за вземане" : s.label;
          return (
            <Button
              key={to}
              type="submit"
              name="to"
              value={to}
              variant={s.variant}
              className={to === "cancelled" ? "text-error" : undefined}
              pending={pending}
              onClick={(e) => {
                if (s.confirm && !confirm(s.confirm)) e.preventDefault();
              }}
            >
              {label}
            </Button>
          );
        })}
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function OrderNotesForm({ id, notesInternal, econt, showEcont }: { id: string; notesInternal: string; econt: string; showEcont: boolean }) {
  const [state, dispatch, pending] = useActionState(orderNotesAction, null);
  const onSubmit = useSubmitKeepingValues(dispatch);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      {showEcont ? (
        <TextField name="econtShipmentNumber" label="Номер на пратката (Еконт)" defaultValue={econt} state={state} inputMode="numeric" help="Въведи го преди „Изпратена“ — влиза в имейла до клиента." />
      ) : null}
      <TextareaField name="notesInternal" label="Вътрешна бележка (клиентът не я вижда)" rows={3} defaultValue={notesInternal} state={state} />
      <FormMessage state={state} />
      <Button type="submit" pending={pending} pendingText="Записва се…" className="self-start">
        Запиши
      </Button>
    </form>
  );
}
