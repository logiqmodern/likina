import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/admin/common/page-parts";
import { PageHeader } from "@/components/admin/forms";
import { ReviewForm } from "@/components/admin/reviews/review-form";
import { PanelSkeleton } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { adminSection } from "@/lib/admin-nav";
import { requireAdmin } from "@/server/admin/auth";
import { listAllReviews } from "@/server/admin/reviews";

export const metadata: Metadata = { title: "Отзиви" };

async function Body() {
  await requireAdmin({ roles: adminSection("nastroyki").roles });
  const items = await listAllReviews(getDb());
  return (
    <div className="flex flex-col gap-3">
      {items.map((r) => (
        <ReviewForm
          key={`${r.id}-${r.updatedAt.getTime()}`}
          v={{ id: r.id, authorName: r.authorName, textBg: r.textBg ?? "", textEn: r.textEn ?? "", sortOrder: r.sortOrder, isPublished: r.isPublished }}
        />
      ))}
      <ReviewForm key={`new-${items.length}`} v={{ id: null, authorName: "", textBg: "", textEn: "", sortOrder: items.length + 1, isPublished: true }} />
    </div>
  );
}

export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/admin/nastroyki">Настройки</BackLink>
      <PageHeader title="Отзиви от клиенти" description="Само истински отзиви — име и текст. Показват се на началната страница." />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <Body />
      </Suspense>
    </div>
  );
}
