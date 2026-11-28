"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { artworkStatusAction, attachImageAction, imageAction } from "@/app/(bg)/admin/_actions/artworks";
import { Button, FormMessage } from "@/components/admin/forms";
import { UploadQueue } from "@/components/admin/media/upload-queue";
import { mediaSrc } from "@/components/admin/media/types";
import { Panel } from "@/components/admin/ui";

export interface ArtworkPhoto {
  id: string;
  mediaId: string;
  altBg: string;
}

function PhotoRow({ photo, index, count }: { photo: ArtworkPhoto; index: number; count: number }) {
  const [state, action, pending] = useActionState(imageAction, null);
  return (
    <li className="flex gap-3 rounded-2xl border border-line bg-white p-3">
      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4EFE8]">
        <Image src={mediaSrc(photo.mediaId)} alt="" fill sizes="80px" className="object-contain" />
      </div>
      <form action={action} className="flex min-w-0 flex-1 flex-col gap-2">
        <input type="hidden" name="imageId" value={photo.id} />
        {index === 0 ? <span className="text-[13px] font-bold text-accent-600">Корица (първа снимка)</span> : null}
        <label className="sr-only" htmlFor={`alt-${photo.id}`}>
          Описание на снимката
        </label>
        <div className="flex gap-2">
          <input id={`alt-${photo.id}`} name="alt" defaultValue={photo.altBg} maxLength={300} className="field-input min-w-0 flex-1" />
          <Button type="submit" name="op" value="alt" pending={pending}>
            Запиши
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button type="submit" name="op" value="up" variant="ghost" disabled={pending || index === 0} aria-label="Премести нагоре">
            ↑ Нагоре
          </Button>
          <Button type="submit" name="op" value="down" variant="ghost" disabled={pending || index === count - 1} aria-label="Премести надолу">
            ↓ Надолу
          </Button>
          <Button
            type="submit"
            name="op"
            value="remove"
            variant="ghost"
            className="text-error"
            disabled={pending}
            onClick={(e) => {
              if (!confirm("Да махна ли тази снимка от творбата?")) e.preventDefault();
            }}
          >
            Махни
          </Button>
        </div>
        {state && !state.ok ? <FormMessage state={state} /> : null}
      </form>
    </li>
  );
}

/** Photos of an artwork: add (with alt text), reorder, remove. */
export function ArtworkPhotos({ artworkId, photos }: { artworkId: string; photos: ArtworkPhoto[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(photos.length === 0);
  const [error, setError] = useState<string | null>(null);
  return (
    <Panel className="flex flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">Снимки ({photos.length})</h2>
        {!adding ? (
          <Button variant="dark" onClick={() => setAdding(true)}>
            + Добави снимки
          </Button>
        ) : null}
      </div>
      {photos.length === 0 ? <p className="text-[15px] text-ink-2">Още няма снимки. Първата снимка е корицата в магазина.</p> : null}
      <ol className="flex flex-col gap-2">
        {photos.map((p, i) => (
          <PhotoRow key={p.id} photo={p} index={i} count={photos.length} />
        ))}
      </ol>
      {adding ? (
        <div className="rounded-2xl border border-dashed border-line p-3">
          <UploadQueue
            onUploaded={async (item) => {
              const r = await attachImageAction(artworkId, item.id, item.alt);
              setError(r.ok ? null : r.message);
              router.refresh();
            }}
          />
          {error ? <p className="field-error">{error}</p> : null}
        </div>
      ) : null}
    </Panel>
  );
}

const STATUS_TEXT: Record<string, string> = {
  available: "Налична",
  reserved: "Резервирана (чака плащане)",
  sold: "Продадена",
  draft: "Чернова",
  hidden: "Скрита",
};

/** Status box: sold outside the site, back on sale, delete, view on the site. */
export function ArtworkStatusBox({
  id,
  status,
  kind,
  soldOffline,
  publicHref,
}: {
  id: string;
  status: string;
  kind: string;
  soldOffline: boolean;
  publicHref: string | null;
}) {
  const [state, action, pending] = useActionState(artworkStatusAction, null);
  return (
    <Panel className="flex flex-col gap-3 p-4 sm:p-6">
      <h2 className="text-lg font-extrabold">Статус: {STATUS_TEXT[status] ?? status}</h2>
      {publicHref ? (
        <a href={publicHref} target="_blank" rel="noopener" className="link self-start font-semibold">
          Виж в сайта ↗
        </a>
      ) : null}
      <form action={action} className="flex flex-col gap-2">
        <input type="hidden" name="id" value={id} />
        {kind === "original" && status !== "sold" && status !== "reserved" ? (
          <Button
            type="submit"
            name="op"
            value="sold"
            variant="dark"
            pending={pending}
            onClick={(e) => {
              if (!confirm("Творбата е продадена извън сайта (в ателието, на изложба)? Ще спре да се продава онлайн.")) e.preventDefault();
            }}
          >
            Продадена извън сайта
          </Button>
        ) : null}
        {status === "sold" && soldOffline ? (
          <Button type="submit" name="op" value="relist" pending={pending}>
            Върни в продажба
          </Button>
        ) : null}
        <Button
          type="submit"
          name="op"
          value="delete"
          variant="ghost"
          className="self-start text-error"
          pending={pending}
          onClick={(e) => {
            if (!confirm("Да изтрия ли творбата завинаги? Ако има поръчки, няма да може — тогава я направи „Скрита“.")) e.preventDefault();
          }}
        >
          Изтрий творбата
        </Button>
        <FormMessage state={state} />
      </form>
    </Panel>
  );
}
