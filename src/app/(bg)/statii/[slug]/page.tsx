import type { Metadata } from "next";
import { ArticlePage, articleMetadata, articleParams } from "@/components/site/pages/articles";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articleParams("bg");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMetadata("bg", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ArticlePage lang={"bg"} slug={(await params).slug} />;
}
