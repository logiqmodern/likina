import { ArticlesIndex, articlesIndexMetadata } from "@/components/site/pages/articles";

export const metadata = articlesIndexMetadata("en");

export default function Page() {
  return <ArticlesIndex lang={"en"} />;
}
