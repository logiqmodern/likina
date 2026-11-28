"use client";

import { useActionState } from "react";
import { reviewAction } from "@/app/(bg)/admin/_actions/reviews";
import { useSubmitKeepingValues } from "@/components/admin/common/use-keep-values";
import { Button, CheckboxField, FormMessage, TextareaField, TextField } from "@/components/admin/forms";
import { Panel } from "@/components/admin/ui";

export interface ReviewValues {
  id: string | null;
  authorName: string;
  textBg: string;
  textEn: string;
  sortOrder: number;
  isPublished: boolean;
}

export function ReviewForm({ v }: { v: ReviewValues }) {
  const [state, dispatch, pending] = useActionState(reviewAction, null);
  const onSubmit = useSubmitKeepingValues(dispatch);
  return (
    <Panel className="p-4 sm:p-5">
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        {v.id ? <input type="hidden" name="id" value={v.id} /> : <h3 className="text-[17px] font-extrabold">Нов отзив</h3>}
        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
          <TextField name="authorName" label="Име" defaultValue={v.authorName} state={state} />
          <TextField name="sortOrder" label="Ред" inputMode="numeric" defaultValue={String(v.sortOrder)} state={state} />
        </div>
        <TextareaField name="textBg" label="Текст" rows={3} defaultValue={v.textBg} state={state} />
        <TextareaField name="textEn" label="English (празно = автоматичен превод)" rows={3} defaultValue={v.textEn} state={state} lang="en" />
        <CheckboxField name="isPublished" label="Показва се в сайта" defaultChecked={v.isPublished} />
        <FormMessage state={state} />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" pending={pending} variant={v.id ? "secondary" : "primary"}>
            {v.id ? "Запиши" : "Добави отзива"}
          </Button>
          {v.id ? (
            <Button
              type="submit"
              name="op"
              value="delete"
              variant="ghost"
              className="text-error"
              pending={pending}
              onClick={(e) => {
                if (!confirm("Да изтрия ли отзива? (По-добре махни отметката „Показва се“, ако може да потрябва.)")) e.preventDefault();
              }}
            >
              Изтрий
            </Button>
          ) : null}
        </div>
      </form>
    </Panel>
  );
}
