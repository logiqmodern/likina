"use client";

import { useActionState } from "react";
import { saveArtworkAction } from "@/app/(bg)/admin/_actions/artworks";
import { useSubmitKeepingValues } from "@/components/admin/common/use-keep-values";
import { Button, CheckboxField, FormMessage, SelectField, TextareaField, TextField, WarningsConfirm } from "@/components/admin/forms";
import { Panel } from "@/components/admin/ui";

export interface ArtworkFormValues {
  id: string | null;
  titleBg: string;
  artistId: string;
  kind: "original" | "print";
  status: string;
  categoryIds: string[];
  price: string;
  compareAt: string;
  width: string;
  height: string;
  depth: string;
  framed: "" | "yes" | "no";
  year: string;
  stock: string;
  techniqueBg: string;
  materialsBg: string;
  descriptionBg: string;
  titleEn: string;
  techniqueEn: string;
  materialsEn: string;
  descriptionEn: string;
  sizeNote: string | null;
  sizeNeedsCheck: boolean;
}

const STATUS_OPTIONS = [
  { value: "available", label: "Налична — вижда се и може да се купи" },
  { value: "hidden", label: "Скрита — не се вижда в сайта" },
  { value: "draft", label: "Чернова — още не е готова" },
];

/** Artwork editor (§10.2.2): one page, plain words, the price and size up front. */
export function ArtworkForm({
  values: v,
  artists,
  categories,
  lockedStatus,
  translationAvailable,
}: {
  values: ArtworkFormValues;
  artists: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
  /** sold / reserved — set by orders or „Продадена“, not here */
  lockedStatus: string | null;
  translationAvailable: boolean;
}) {
  const [state, dispatch, pending] = useActionState(saveArtworkAction, null);
  const onSubmit = useSubmitKeepingValues(dispatch);

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {v.id ? <input type="hidden" name="id" value={v.id} /> : null}

      <Panel className="flex flex-col gap-4 p-4 sm:p-6">
        <h2 className="text-lg font-extrabold">Основно</h2>
        <TextField name="titleBg" label="Заглавие" defaultValue={v.titleBg} state={state} required maxLength={200} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField name="artistId" label="Автор" defaultValue={v.artistId} state={state} options={[{ value: "", label: "— без автор —" }, ...artists.map((a) => ({ value: a.id, label: a.name }))]} />
          <SelectField
            name="kind"
            label="Вид"
            defaultValue={v.kind}
            state={state}
            options={[
              { value: "original", label: "Оригинал (един екземпляр)" },
              { value: "print", label: "Арт принт (може да има няколко)" },
            ]}
          />
        </div>
        {lockedStatus ? (
          <p className="rounded-xl bg-[#F3ECE1] px-3.5 py-3 text-[15px]">
            Статус: <strong>{lockedStatus}</strong>. Променя се от бутоните отдясно или от поръчката.
            <input type="hidden" name="status" value="available" />
          </p>
        ) : (
          <SelectField name="status" label="Статус" defaultValue={v.status} state={state} options={STATUS_OPTIONS} />
        )}
        <fieldset>
          <legend className="field-label">Категории</legend>
          <div className="flex flex-wrap gap-x-5">
            {categories.map((c) => (
              <CheckboxField key={c.id} name="categoryIds" value={c.id} label={c.name} defaultChecked={v.categoryIds.includes(c.id)} />
            ))}
          </div>
        </fieldset>
      </Panel>

      <Panel className="flex flex-col gap-4 p-4 sm:p-6">
        <h2 className="text-lg font-extrabold">Цена</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="price" label="Цена (€)" inputMode="decimal" defaultValue={v.price} state={state} help="Доставката е включена в цената. Празно = „Цена при запитване“." />
          <TextField name="compareAt" label="Стара цена (€), по желание" inputMode="decimal" defaultValue={v.compareAt} state={state} help="Показва се зачертана. Само при истинско намаление." />
        </div>
        <TextField name="stock" label="Брой (само за арт принтове)" inputMode="numeric" defaultValue={v.stock} state={state} className="sm:max-w-xs" />
      </Panel>

      <Panel className="flex flex-col gap-4 p-4 sm:p-6">
        <h2 className="text-lg font-extrabold">Размер</h2>
        {v.sizeNeedsCheck ? (
          <p className="rounded-xl border border-warning-border bg-warning-bg px-3.5 py-3 text-[15px] text-warning-text">
            <strong>Провери размера.</strong> Взет е от стария сайт: „{v.sizeNote}“. Поправи го, ако трябва, и запиши.
          </p>
        ) : null}
        <div className="grid grid-cols-3 gap-3">
          <TextField name="width" label="Ширина (см)" inputMode="decimal" defaultValue={v.width} state={state} />
          <TextField name="height" label="Височина (см)" inputMode="decimal" defaultValue={v.height} state={state} />
          <TextField name="depth" label="Дълбочина (см)" inputMode="decimal" defaultValue={v.depth} state={state} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            name="framed"
            label="Рамка"
            defaultValue={v.framed}
            state={state}
            options={[
              { value: "", label: "— не е посочено —" },
              { value: "yes", label: "С рамка (размерът е с рамката)" },
              { value: "no", label: "Без рамка" },
            ]}
          />
          <TextField name="year" label="Година, по желание" inputMode="numeric" defaultValue={v.year} state={state} />
        </div>
      </Panel>

      <Panel className="flex flex-col gap-4 p-4 sm:p-6">
        <h2 className="text-lg font-extrabold">Описание</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="techniqueBg" label="Техника" defaultValue={v.techniqueBg} state={state} placeholder="напр. яйчна темпера" />
          <TextField name="materialsBg" label="Материали" defaultValue={v.materialsBg} state={state} placeholder="напр. дърво, левкас, 23 К злато" />
        </div>
        <TextareaField
          name="descriptionBg"
          label="Текст за творбата"
          rows={10}
          defaultValue={v.descriptionBg}
          state={state}
          help="Празен ред = нов абзац. Ред, започващ с „- “ = точка от списък. „## “ = подзаглавие."
        />
      </Panel>

      <Panel className="p-4 sm:p-6">
        <details>
          <summary className="cursor-pointer text-lg font-extrabold">English version</summary>
          <div className="mt-4 flex flex-col gap-4">
            <p className="text-[15px] text-ink-2">
              {translationAvailable
                ? "Празните полета се превеждат автоматично при запис. Попълнени — остават както са."
                : "Автоматичният превод още не е включен (липсва ключ). Попълни ръчно или остави празно — сайтът ще покаже българския текст."}
            </p>
            <TextField name="titleEn" label="Title" defaultValue={v.titleEn} state={state} lang="en" />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="techniqueEn" label="Technique" defaultValue={v.techniqueEn} state={state} lang="en" />
              <TextField name="materialsEn" label="Materials" defaultValue={v.materialsEn} state={state} lang="en" />
            </div>
            <TextareaField name="descriptionEn" label="Description" rows={8} defaultValue={v.descriptionEn} state={state} lang="en" />
            {translationAvailable ? <CheckboxField name="retranslate" label="Преведи наново целия английски текст от българския" /> : null}
          </div>
        </details>
      </Panel>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-3 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <FormMessage state={state} />
        <WarningsConfirm warnings={state && !state.ok ? state.warnings : undefined} pending={pending} />
        <Button type="submit" variant="primary" pending={pending} pendingText="Записва се…" className="w-full sm:w-auto sm:self-start">
          {v.id ? "Запиши промените" : "Създай творбата"}
        </Button>
      </div>
    </form>
  );
}
