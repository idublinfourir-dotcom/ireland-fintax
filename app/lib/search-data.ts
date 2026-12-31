/* The pure parts of the structured data (schema.org JSON-LD). */

import { isTranslated, localeHref, type Locale } from "./i18n.ts";

export type Crumb = { label: string; href?: string };

/** The script tag's text. "<" is escaped so text in it can never close the tag. */
export const jsonLdText = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

/** A page's trail. Steps with no link are left out, except the last: that is
    the page itself, and search engines take its address. Null under two steps. */
export function breadcrumbList(items: Crumb[], locale: Locale, base: string) {
  const steps = items.filter((item, i) => item.href || i === items.length - 1);
  if (steps.length < 2) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map(({ label, href }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: label,
      // A page that is only translated around its edges (the blog) keeps its English address.
      ...(href && {
        item: `${base}${isTranslated(href.split("?")[0]) ? localeHref(locale, href) : href}`,
      }),
    })),
  };
}
