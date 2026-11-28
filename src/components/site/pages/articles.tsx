import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type Article, findArticle, listArticles, readingMinutes } from "@/content/articles";
import { href, type Lang } from "@/i18n";
import { blogPosting, breadcrumbs, organization } from "@/lib/structured-data";
import { JsonLd } from "../json-ld";
import { SiteShell } from "../shell";

/* Articles (SEO + GEO): /statii and /en/articles. Content lives in src/content/articles.ts. */

const T = {
  bg: {
    title: "Статии",
    lead: "За иконите, яйчната темпера, златото и картините, които правим. Пишем за неща, които хората ни питат в ателието.",
    description: "Статии от ателие Ликина: как се изписва икона, каква икона да подарите, как да се грижите за нея, оригинал или арт принт.",
    home: "Начало",
    min: "мин. четене",
    more: "Още статии",
    read: "Прочетете",
    cta: "Разгледайте творбите в магазина",
  },
  en: {
    title: "Articles",
    lead: "About icons, egg tempera, gold and the paintings we make. We write about the things people ask us at the atelier.",
    description: "Articles from the Likina atelier: how an icon is painted, which icon to give as a gift, how to care for it, original or art print.",
    home: "Home",
    min: "min read",
    more: "More articles",
    read: "Read",
    cta: "Browse the works in the shop",
  },
} as const;

const other = (lang: Lang): Lang => (lang === "bg" ? "en" : "bg");

function formatDate(lang: Lang, ymd: string) {
  return new Intl.DateTimeFormat(lang === "bg" ? "bg-BG" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${ymd}T00:00:00Z`),
  );
}

function Meta({ lang, a }: { lang: Lang; a: Article }) {
  return (
    <p className="text-[14px] text-muted">
      <time dateTime={a.publishedAt}>{formatDate(lang, a.publishedAt)}</time> · {readingMinutes(a[lang].html)} {T[lang].min}
    </p>
  );
}

function ArticleCard({ lang, a }: { lang: Lang; a: Article }) {
  const c = a[lang];
  return (
    <li>
      <Link href={href.article(lang, c.slug)} className="card group flex h-full flex-col gap-3 p-5 transition hover:-translate-y-0.5 sm:p-6">
        <Meta lang={lang} a={a} />
        <h2 className="text-[20px] font-extrabold leading-snug text-ink group-hover:underline group-hover:underline-offset-4">{c.title}</h2>
        <p className="text-ink-2">{c.lead}</p>
        <span className="mt-auto pt-1 font-semibold text-ink">{T[lang].read} →</span>
      </Link>
    </li>
  );
}

export function articlesIndexMetadata(lang: Lang): Metadata {
  return {
    title: T[lang].title,
    description: T[lang].description,
    alternates: { canonical: href.page(lang, "articles"), languages: { bg: href.page("bg", "articles"), en: href.page("en", "articles") } },
  };
}

export function ArticlesIndex({ lang }: { lang: Lang }) {
  const t = T[lang];
  const items = listArticles();
  return (
    <SiteShell lang={lang} alt={href.page(other(lang), "articles")}>
      <JsonLd
        data={breadcrumbs([
          { name: t.home, path: href.page(lang, "home") },
          { name: t.title, path: href.page(lang, "articles") },
        ])}
      />
      <div className="container-site flex flex-col gap-8 py-10">
        <header className="flex max-w-3xl flex-col gap-3">
          <h1 className="h1">{t.title}</h1>
          <p className="text-[18px] text-ink-2">{t.lead}</p>
        </header>
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((a) => (
            <ArticleCard key={a.bg.slug} lang={lang} a={a} />
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}

export function articleMetadata(lang: Lang, slug: string): Metadata {
  const a = findArticle(lang, slug);
  if (!a) return {};
  const c = a[lang];
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical: href.article(lang, c.slug), languages: { bg: href.article("bg", a.bg.slug), en: href.article("en", a.en.slug) } },
    openGraph: { type: "article", title: c.title, description: c.description, publishedTime: a.publishedAt, modifiedTime: a.updatedAt ?? a.publishedAt },
  };
}

export function articleParams(lang: Lang) {
  return listArticles().map((a) => ({ slug: a[lang].slug }));
}

export function ArticlePage({ lang, slug }: { lang: Lang; slug: string }) {
  const a = findArticle(lang, slug);
  if (!a) notFound();
  const c = a[lang];
  const t = T[lang];
  const path = href.article(lang, c.slug);
  const more = listArticles()
    .filter((x) => x !== a)
    .slice(0, 4);
  return (
    <SiteShell lang={lang} alt={href.article(other(lang), a[other(lang)].slug)}>
      <JsonLd
        data={[
          organization(lang),
          blogPosting({ title: c.title, description: c.description, path, lang, publishedAt: a.publishedAt, updatedAt: a.updatedAt, altPath: href.article(other(lang), a[other(lang)].slug) }),
          breadcrumbs([
            { name: t.home, path: href.page(lang, "home") },
            { name: t.title, path: href.page(lang, "articles") },
            { name: c.title, path },
          ]),
        ]}
      />
      <article className="container-site flex max-w-3xl flex-col gap-6 py-10">
        <nav aria-label="breadcrumb" className="text-[14px] text-muted">
          <Link href={href.page(lang, "articles")} className="link">
            {t.title}
          </Link>
        </nav>
        <header className="flex flex-col gap-3">
          <h1 className="h1">{c.title}</h1>
          <Meta lang={lang} a={a} />
          <p className="text-[19px] leading-relaxed text-ink">{c.lead}</p>
        </header>
        <div className="prose-likina" dangerouslySetInnerHTML={{ __html: c.html }} />
        <p>
          <Link href={href.page(lang, "gallery")} className="btn btn-primary min-h-12 px-6">
            {t.cta}
          </Link>
        </p>
      </article>
      {more.length ? (
        <section className="container-site flex flex-col gap-5 pb-14" aria-labelledby="more-articles">
          <h2 id="more-articles" className="h2">
            {t.more}
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {more.map((x) => (
              <ArticleCard key={x.bg.slug} lang={lang} a={x} />
            ))}
          </ul>
        </section>
      ) : null}
    </SiteShell>
  );
}
