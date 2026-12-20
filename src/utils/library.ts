import { getCollection, type CollectionEntry } from "astro:content";
import { AUDIO_BASE_URL } from "@/consts.ts";
import { LIBRARY, findCategory, type LibraryCategory } from "@/data/library.ts";
import { libraryPath, otherLocale, type Locale } from "@/i18n/index.ts";

export type Article = CollectionEntry<"articles">;

/** Language of an article, from the folder it is in. */
export const articleLocale = (article: Article): Locale =>
  article.id.startsWith("sk/") ? "sk" : "en";

/** Last part of the article's address, from its file name. */
export const articleSlug = (article: Article) =>
  article.id.split("/").pop() ?? article.id;

/** Shared key of an article and its translations: the English slug. */
export const translationKey = (article: Article) =>
  article.data.translationOf ?? articleSlug(article);

export const categoryHref = (locale: Locale, category: LibraryCategory) =>
  libraryPath(locale, category.slug[locale]);

export function articleHref(article: Article): string {
  const locale = articleLocale(article);
  const category = findCategory(article.data.category);
  return libraryPath(
    locale,
    category?.slug[locale] ?? article.data.category,
    articleSlug(article),
  );
}

/** Lists a category's articles in one language, in reading order. */
export async function getCategoryArticles(
  locale: Locale,
  categoryKey: string,
): Promise<Article[]> {
  const articles = await getCollection(
    "articles",
    (article) =>
      article.data.category === categoryKey &&
      articleLocale(article) === locale,
  );
  return articles.sort(
    (a, b) =>
      a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

/** Finds the same article in the other language, if it has been translated. */
export async function findTranslation(
  article: Article,
): Promise<Article | undefined> {
  const target = otherLocale(articleLocale(article));
  const key = translationKey(article);
  const [match] = await getCollection(
    "articles",
    (candidate) =>
      articleLocale(candidate) === target && translationKey(candidate) === key,
  );
  return match;
}

/** Address of an article's spoken recording, or `undefined` when it has none. */
export function articleAudioUrl(article: Article): string | undefined {
  return article.data.audio
    ? `${AUDIO_BASE_URL}/${articleLocale(article)}/${article.data.audioFile ?? `${articleSlug(article)}.mp3`}`
    : undefined;
}

/** Lists every article in one language, in series order. */
export async function getSeriesArticles(locale: Locale): Promise<Article[]> {
  const perCategory = await Promise.all(
    LIBRARY.map((category) => getCategoryArticles(locale, category.key)),
  );
  return perCategory.flat();
}

/** Lists every article in one language with a recording, in series order. */
export async function getAudioArticles(locale: Locale): Promise<Article[]> {
  return (await getSeriesArticles(locale)).filter(
    (article) => article.data.audio,
  );
}

/** The article that follows this one in the series, if any. */
export async function findNextArticle(
  article: Article,
): Promise<Article | undefined> {
  const series = await getSeriesArticles(articleLocale(article));
  const index = series.findIndex((candidate) => candidate.id === article.id);
  return index >= 0 ? series[index + 1] : undefined;
}
