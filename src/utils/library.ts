import { getCollection, type CollectionEntry } from "astro:content";
import { AUDIO_BASE_URL } from "@/consts.ts";
import { LIBRARY } from "@/data/library.ts";

export type Article = CollectionEntry<"articles">;

/** Lists a category's articles in reading order. Used by the library menu and pages. */
export async function getCategoryArticles(
  categorySlug: string,
): Promise<Article[]> {
  const articles = await getCollection(
    "articles",
    ({ data }) => data.category === categorySlug,
  );
  return articles.sort(
    (a, b) =>
      a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

/** Address of an article's spoken recording, or `undefined` when it has none. */
export function articleAudioUrl(article: Article): string | undefined {
  return article.data.audio
    ? `${AUDIO_BASE_URL}/en/${article.data.audioFile ?? `${article.id}.mp3`}`
    : undefined;
}

/** Lists every article with a recording, in series order. Used by the playlist. */
export async function getAudioArticles(): Promise<Article[]> {
  const perCategory = await Promise.all(
    LIBRARY.map((category) => getCategoryArticles(category.slug)),
  );
  return perCategory.flat().filter((article) => article.data.audio);
}
