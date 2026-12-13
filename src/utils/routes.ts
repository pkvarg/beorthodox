import { getCollection } from "astro:content";
import { LIBRARY, findCategory } from "@/data/library.ts";
import type { Locale } from "@/i18n/index.ts";
import { articleLocale, articleSlug } from "@/utils/library.ts";

/** Static paths of every category page in one language. */
export const categoryStaticPaths = (locale: Locale) =>
  LIBRARY.map((category) => ({
    params: { category: category.slug[locale] },
    props: { category },
  }));

/** Static paths of every article page in one language. */
export async function articleStaticPaths(locale: Locale) {
  const articles = await getCollection(
    "articles",
    (article) => articleLocale(article) === locale,
  );
  return articles.flatMap((article) => {
    const category = findCategory(article.data.category);
    return category
      ? [
          {
            params: {
              category: category.slug[locale],
              article: articleSlug(article),
            },
            props: { article, category },
          },
        ]
      : [];
  });
}
