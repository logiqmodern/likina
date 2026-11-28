import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ArtworkEditPage } from "@/components/admin/artworks/edit-page";
import { PanelSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Творба" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function Body({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(id).success) notFound();
  return <ArtworkEditPage id={id} justCreated={sp.nova === "1"} />;
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<PanelSkeleton rows={6} />}>
      <Body {...props} />
    </Suspense>
  );
}
