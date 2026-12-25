import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

export const SOCIAL_IMAGE = {
  url: "/branding-kumply/png/social-banner-1200x630.png",
  width: 1200,
  height: 630,
  alt: "KUMPLY: verification for wallets and AI agents on the Avalanche® blockchain",
};

/**
 * Title, description, canonical and share card of one page. The same URL serves English and
 * Spanish (localePrefix: "never"), so there is one canonical and no hreflang.
 */
export async function buildMetadata(path: string, title: string, description: string): Promise<Metadata> {
  const es = (await getLocale()) === "es";
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: "website",
      url: path,
      siteName: "KUMPLY",
      locale: es ? "es_MX" : "en_US",
      images: [SOCIAL_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [SOCIAL_IMAGE.url] },
  };
}

/** Metadata from the "Meta" messages: `<page>.title` and `<page>.description`. */
export async function pageMetadata(path: string, page: string): Promise<Metadata> {
  const t = await getTranslations("Meta");
  return buildMetadata(path, t(`${page}.title`), t(`${page}.description`));
}

/** Metadata of a [slug] page, from the title and subtitle it already shows. */
export async function slugMetadata(
  base: string,
  namespace: string,
  slug: string,
  slugs: readonly string[]
): Promise<Metadata> {
  if (!slugs.includes(slug)) return {};
  const t = await getTranslations(namespace);
  return buildMetadata(`/${base}/${slug}`, t(`${slug}.title`), t(`${slug}.subtitle`));
}
