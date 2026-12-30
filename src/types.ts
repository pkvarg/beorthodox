/** Page metadata for `BaseHead` and layouts. */
export interface SeoProps {
  /** Page title. The site name is appended. */
  title?: string;
  /** Page and social description. Defaults to the site description in the page's language. */
  description?: string;
  /** Social image. Defaults to `/og-image.jpg`, or `/og-image-sk.jpg` on Slovak pages. */
  image?: string;
  /** Open Graph type. */
  type?: "website" | "article";
  /** Override `NOINDEX_ROUTES` for this page's robots tag. */
  noindex?: boolean;
  /** Address of the same page in the other language, if it exists. */
  alternate?: string;
}
