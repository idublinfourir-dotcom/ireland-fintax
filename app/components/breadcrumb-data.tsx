"use client";

import { site } from "../lib/content";
import { breadcrumbList, jsonLdText, type Crumb } from "../lib/search-data";
import { useLocale } from "./locale-link";

/* The page trail for search engines. A client component because ui.tsx is
   shared with client components, so it cannot read the request. No nonce: the
   CSP does not apply to a data block, which the browser never runs. */
export function BreadcrumbData({ items }: { items: Crumb[] }) {
  const data = breadcrumbList(items, useLocale(), site.url);
  return data && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}
