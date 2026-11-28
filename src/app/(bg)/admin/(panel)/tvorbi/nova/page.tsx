import type { Metadata } from "next";
import { Suspense } from "react";
import { ArtworkEditPage } from "@/components/admin/artworks/edit-page";
import { PanelSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Нова творба" };

export default function Page() {
  return (
    <Suspense fallback={<PanelSkeleton rows={6} />}>
      <ArtworkEditPage id={null} />
    </Suspense>
  );
}
