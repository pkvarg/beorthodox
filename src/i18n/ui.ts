import { typeset, type Locale } from "@/i18n/index.ts";

const en = {
  "site.description":
    "Orthodox: holding the right belief. Worship in spirit and in truth.",
  "skip.label": "Skip to main content",
  "nav.library": "Library",
  "nav.menu": "Menu",
  "nav.switch": "SK",
  "nav.switchLabel": "Slovenská verzia",
  "banner.label": "Site status",
  "banner.text": "This site is under construction. So are we.",
  "banner.verse": "(Philippians 1:6)",
  "footer.privacy": "Privacy",
  "consent.label": "Cookies and analytics",
  "consent.text":
    "We would like to use anonymous analytics to see which pages are read. It starts only if you accept, it sets no cookies, and it does not tell us who you are.",
  "consent.more": "Read more about privacy",
  "consent.accept": "Accept",
  "consent.decline": "Decline",
  "article.back": "Back",
  "article.next": "Next",
  "article.scriptureNote":
    "Scripture quotations are from the King James Version.",
  "audio.listen": "Listen to this article",
  "audio.download": "Download the recording",
  "audio.aiVoice": "Narrated with an AI voice.",
  "playlist.nowPlaying": "Now playing",
  "playlist.meta":
    "Plays the whole series in order. Narrated with an AI voice.",
  "playlist.read": "Read",
  "playlist.empty": "No recordings yet.",
  "listen.title": "Listen",
  "listen.description":
    "Listen to the Be Orthodox series, one recording after another.",
  "library.title": "Library",
  "library.description": "The Be Orthodox library, by category.",
  "library.listen": "Listen to the series",
  "category.description": "articles in the Be Orthodox library.",
  "category.empty": "No articles yet.",
  "category.all": "All categories",
  "home.contents": "Contents",
  "verse.john832.ref": "John 8:32",
  "verse.john832.text":
    "And ye shall know the truth, and the truth shall make you free.",
  "verse.timothy316.ref": "2 Timothy 3:16",
  "verse.timothy316.text": "All scripture is given by inspiration of God.",
  "verse.romans1017.ref": "Romans 10:17",
  "verse.romans1017.text":
    "So then faith cometh by hearing, and hearing by the word of God.",
} as const;

export type UiKey = keyof typeof en;

const sk: Record<UiKey, string> = {
  "site.description":
    "Ortodoxný: zastávajúci správnu vieru. Klaňať sa v duchu a v pravde.",
  "skip.label": "Preskočiť na hlavný obsah",
  "nav.library": "Knižnica",
  "nav.menu": "Menu",
  "nav.switch": "EN",
  "nav.switchLabel": "English version",
  "banner.label": "Stav stránky",
  "banner.text": "Táto stránka je vo výstavbe. My tiež.",
  "banner.verse": "(Filipanom 1,6)",
  "footer.privacy": "Súkromie",
  "consent.label": "Cookies a analytika",
  "consent.text":
    "Radi by sme používali anonymnú analytiku, aby sme videli, ktoré stránky sa čítajú. Spustí sa iba vtedy, ak súhlasíte, nenastavuje žiadne cookies a neprezradí nám, kto ste.",
  "consent.more": "Viac o súkromí",
  "consent.accept": "Súhlasím",
  "consent.decline": "Odmietnuť",
  "article.back": "Späť",
  "article.next": "Ďalej",
  "article.scriptureNote":
    "Biblické citáty sú naším vlastným prekladom anglickej Biblie King James Version (KJV).",
  "audio.listen": "Vypočujte si tento článok",
  "audio.download": "Stiahnuť nahrávku",
  "audio.aiVoice": "Načítané hlasom umelej inteligencie.",
  "playlist.nowPlaying": "Práve hrá",
  "playlist.meta":
    "Prehrá celú sériu po poradí. Načítané hlasom umelej inteligencie.",
  "playlist.read": "Čítať",
  "playlist.empty": "Zatiaľ tu nie sú žiadne nahrávky.",
  "listen.title": "Počúvať",
  "listen.description":
    "Vypočujte si sériu Be Orthodox, jednu nahrávku za druhou.",
  "library.title": "Knižnica",
  "library.description": "Knižnica Be Orthodox podľa kategórií.",
  "library.listen": "Vypočujte si sériu",
  "category.description": "články v knižnici Be Orthodox.",
  "category.empty": "Zatiaľ žiadne články.",
  "category.all": "Všetky kategórie",
  "home.contents": "Obsah",
  "verse.john832.ref": "Ján 8,32",
  "verse.john832.text": "A poznáte pravdu a pravda vás oslobodí.",
  "verse.timothy316.ref": "2. Timotejovi 3,16",
  "verse.timothy316.text": "Celé Písmo je Bohom vdýchnuté.",
  "verse.romans1017.ref": "Rimanom 10,17",
  "verse.romans1017.text":
    "Tak teda viera prichádza z počutia a počutie skrze Božie slovo.",
};

const DICTIONARY: Record<Locale, Record<UiKey, string>> = { en, sk };

/** Returns the interface text for a language, with Slovak typography applied. */
export const useTranslations =
  (locale: Locale) =>
  (key: UiKey): string =>
    typeset(locale, DICTIONARY[locale][key]);
