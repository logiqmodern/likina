import type { Metadata } from "next";
import { ArticlePage, articleMetadata, articleParams } from "@/components/site/pages/articles";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articleParams("en");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMetadata("en", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ArticlePage lang={"en"} slug={(await params).slug} />;
}
