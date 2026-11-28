import { ArticlesIndex, articlesIndexMetadata } from "@/components/site/pages/articles";

export const metadata = articlesIndexMetadata("bg");

export default function Page() {
  return <ArticlesIndex lang={"bg"} />;
}
