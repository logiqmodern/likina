import { notFound } from "next/navigation";
import { BackLink, SuccessNotice } from "@/components/admin/common/page-parts";
import { PageHeader } from "@/components/admin/forms";
import { getDb } from "@/db/client";
import { href } from "@/i18n";
import { adminSection } from "@/lib/admin-nav";
import { requireAdmin } from "@/server/admin/auth";
import { editOptions, getArtworkForEdit } from "@/server/admin/artwork-edit";
import { ArtworkForm, type ArtworkFormValues } from "./artwork-form";
import { ArtworkPhotos, ArtworkStatusBox } from "./artwork-photos";

const cm = (mm: number | null) => (mm === null ? "" : String(mm / 10).replace(".", ","));
const eur = (c: number | null) => (c === null ? "" : String(c / 100).replace(".", ","));

const EMPTY: ArtworkFormValues = {
  id: null,
  titleBg: "",
  artistId: "",
  kind: "original",
  status: "draft",
  categoryIds: [],
  price: "",
  compareAt: "",
  width: "",
  height: "",
  depth: "",
  framed: "",
  year: "",
  stock: "1",
  techniqueBg: "",
  materialsBg: "",
  descriptionBg: "",
  titleEn: "",
  techniqueEn: "",
  materialsEn: "",
  descriptionEn: "",
  sizeNote: null,
  sizeNeedsCheck: false,
};

/** /admin/tvorbi/nova and /admin/tvorbi/[id] */
export async function ArtworkEditPage({ id, justCreated }: { id: string | null; justCreated?: boolean }) {
  await requireAdmin({ roles: adminSection("tvorbi").roles });
  const db = getDb();
  const [options, a] = await Promise.all([editOptions(db), id ? getArtworkForEdit(db, id) : null]);
  if (id && !a) notFound();
  const translationAvailable = !!process.env.ANTHROPIC_API_KEY?.trim();

  const values: ArtworkFormValues = a
    ? {
        id: a.id,
        titleBg: a.titleBg,
        artistId: a.artistId ?? "",
        kind: a.kind === "print" ? "print" : "original",
        status: a.status,
        categoryIds: a.categoryIds,
        price: eur(a.priceCents),
        compareAt: eur(a.compareAtCents),
        width: cm(a.widthMm),
        height: cm(a.heightMm),
        depth: cm(a.depthMm),
        framed: a.framed === null ? "" : a.framed ? "yes" : "no",
        year: a.year ? String(a.year) : "",
        stock: String(a.stock),
        techniqueBg: a.techniqueBg ?? "",
        materialsBg: a.materialsBg ?? "",
        descriptionBg: a.descriptionBgText,
        titleEn: a.titleEn ?? "",
        techniqueEn: a.techniqueEn ?? "",
        materialsEn: a.materialsEn ?? "",
        descriptionEn: a.descriptionEnText,
        sizeNote: a.sizeNote,
        sizeNeedsCheck: a.sizeNeedsCheck,
      }
    : EMPTY;
  const locked = a && (a.status === "sold" || a.status === "reserved") ? (a.status === "sold" ? "Продадена" : "Резервирана") : null;
  const isPublic = a && ["available", "reserved", "sold"].includes(a.status);

  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/admin/tvorbi">Всички творби</BackLink>
      <PageHeader title={a ? a.titleBg : "Нова творба"} description={a ? undefined : "Попълни основното и запиши — после добавяш снимките."} />
      {justCreated ? <SuccessNotice>Творбата е създадена. Добави снимки отдолу.</SuccessNotice> : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="flex flex-col gap-4">
          {a ? <ArtworkPhotos artworkId={a.id} photos={a.images} /> : null}
          <ArtworkForm values={values} artists={options.artists} categories={options.categories} lockedStatus={locked} translationAvailable={translationAvailable} />
        </div>
        {a ? (
          <div className="lg:sticky lg:top-4">
            <ArtworkStatusBox id={a.id} status={a.status} kind={a.kind} soldOffline={a.soldOffline} publicHref={isPublic ? href.artwork("bg", a.slug) : null} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
