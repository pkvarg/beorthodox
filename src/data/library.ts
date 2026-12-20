import type { Locale } from "@/i18n/index.ts";

type Localized<T> = Record<Locale, T>;

export type LibraryCategory = {
  /** Stable key that articles name in their `category` field. */
  key: string;
  slug: Localized<string>;
  name: Localized<string>;
  subcategories: Localized<string[]>;
};

export const LIBRARY: LibraryCategory[] = [
  {
    key: "who-are-we",
    slug: { en: "who-are-we", sk: "kto-sme" },
    name: { en: "What is the church?", sk: "Čo je cirkev?" },
    subcategories: { en: [], sk: [] },
  },
  {
    key: "the-phenomenon",
    slug: { en: "the-phenomenon", sk: "fenomen" },
    name: { en: "The Phenomenon", sk: "Fenomén" },
    subcategories: {
      en: ["Why Protestants are turning to Orthodoxy and Catholicism"],
      sk: ["Prečo protestanti prechádzajú k pravosláviu a katolicizmu"],
    },
  },
  {
    key: "the-question-of-authority",
    slug: { en: "the-question-of-authority", sk: "otazka-autority" },
    name: { en: "The Question of Authority", sk: "Otázka autority" },
    subcategories: {
      en: [
        "“Who gave you the Bible? The Church!”",
        "Is every Protestant his own pope?",
        "Is there a boundary and a governing vision in the Bible?",
      ],
      sk: [
        "„Kto vám dal Bibliu? Cirkev!“",
        "Je každý protestant sám sebe pápežom?",
        "Má Biblia hranicu a riadiacu víziu?",
      ],
    },
  },
  {
    key: "the-biblical-foundation",
    slug: { en: "the-biblical-foundation", sk: "biblicky-zaklad" },
    name: { en: "The Biblical Foundation", sk: "Biblický základ" },
    subcategories: {
      en: [
        "What is a Christian according to the Bible?",
        "What is it to be saved?",
        "The Church in the New Testament",
      ],
      sk: [
        "Kto je kresťan podľa Biblie?",
        "Čo znamená byť spasený?",
        "Cirkev v Novej zmluve",
      ],
    },
  },
  {
    key: "the-deviation",
    slug: { en: "the-deviation", sk: "odklon" },
    name: { en: "The Deviation", sk: "Odklon" },
    subcategories: {
      en: [
        "Hierarchy, tradition, Eucharist: where the drift began",
        "Liturgy, temples, vestments: back to the shadows",
      ],
      sk: [
        "Hierarchia, tradícia, eucharistia: kde sa začal odklon",
        "Liturgia, chrámy, rúcha: späť k tieňom",
      ],
    },
  },
  {
    key: "assessing-the-present",
    slug: { en: "assessing-the-present", sk: "hodnotenie-sucasnosti" },
    name: { en: "Assessing the Present", sk: "Hodnotenie súčasnosti" },
    subcategories: {
      en: [
        "What is missing in today’s Protestantism?",
        "The Local Churches (Watchman Nee, Witness Lee, “the Lord’s Recovery”)",
        "After conversion: satisfaction, or a 7–10 year cycle?",
      ],
      sk: [
        "Čo chýba dnešnému protestantizmu?",
        "Miestne cirkvi (Watchman Nee, Witness Lee, „Pánova obnova“)",
        "Po obrátení: spokojnosť, alebo 7- až 10-ročný cyklus?",
      ],
    },
  },
  {
    key: "the-way-forward",
    slug: { en: "the-way-forward", sk: "cesta-vpred" },
    name: { en: "The Way Forward", sk: "Cesta vpred" },
    subcategories: {
      en: [
        "Growing up in Christ: marks, discipleship, backsliding and assurance",
        "Back to the pattern: one Church from house to house today",
      ],
      sk: [
        "Rast v Kristovi: znaky, učeníctvo, odpadnutie a istota",
        "Späť k vzoru: jedna cirkev z domu do domu dnes",
      ],
    },
  },
];

export const findCategory = (key: string) =>
  LIBRARY.find((category) => category.key === key);
