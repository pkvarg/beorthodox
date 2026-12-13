export const LOCALES = ["en", "sk"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Language of a page, read from its address. Slovak pages live under `/sk/`. */
export function localeFromUrl(url: URL): Locale {
  return /^\/sk(\/|$)/.test(url.pathname) ? "sk" : "en";
}

export const otherLocale = (locale: Locale): Locale =>
  locale === "en" ? "sk" : "en";

/** BCP 47 tag for `lang` attributes. */
export const LANG_TAG: Record<Locale, string> = { en: "en", sk: "sk" };

/** Open Graph locale. */
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", sk: "sk_SK" };

const SEGMENTS = {
  library: { en: "library", sk: "kniznica" },
  listen: { en: "listen", sk: "pocuvaj" },
  privacy: { en: "privacy", sk: "sukromie" },
} as const;

type RouteKey = keyof typeof SEGMENTS;

const prefix = (locale: Locale) => (locale === "en" ? "" : `/${locale}`);

export const homePath = (locale: Locale) => (locale === "en" ? "/" : "/sk/");

export const routePath = (locale: Locale, route: RouteKey) =>
  route === "listen"
    ? `${prefix(locale)}/${SEGMENTS.library[locale]}/${SEGMENTS.listen[locale]}`
    : `${prefix(locale)}/${SEGMENTS[route][locale]}`;

export const libraryPath = (locale: Locale, ...rest: string[]) =>
  [routePath(locale, "library"), ...rest].join("/");

/**
 * Slovak typography: keeps one-letter words and ordinal numbers on the same
 * line as the next word. English text is returned unchanged.
 */
export function typeset(locale: Locale, text: string): string {
  if (locale !== "sk") return text;
  return text
    .replace(/(^|[\s(„“"])([AaIiKkOoSsUuVvZz]) (?=\S)/g, "$1$2 ")
    .replace(/(^|[\s(])(\d+\.) (?=\S)/g, "$1$2 ");
}

const slovakPlural = (count: number, one: string, few: string, many: string) =>
  count === 1 ? one : count >= 2 && count <= 4 ? few : many;

export const articleCountLabel = (locale: Locale, count: number) =>
  locale === "sk"
    ? `${count} ${slovakPlural(count, "článok", "články", "článkov")}`
    : `${count} ${count === 1 ? "article" : "articles"}`;

export const recordingCountLabel = (locale: Locale, count: number) =>
  locale === "sk"
    ? `${count} ${slovakPlural(count, "nahrávka", "nahrávky", "nahrávok")}`
    : `${count} ${count === 1 ? "recording" : "recordings"}`;
