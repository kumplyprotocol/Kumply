import { BLOG_POSTS } from "@/content/blog";

/**
 * Every page under src/app/[locale]. Used by the sitemap, llms.txt and the proxy
 * (which answers 404 for anything else). test/site-routes.test.ts fails if a page
 * folder and this list stop matching.
 */
export const STATIC_ROUTES = [
  "/",
  "/verify",
  "/check",
  "/tiers",
  "/demo",
  "/dashboard",
  "/developers",
  "/docs",
  "/build",
  "/hackathon",
  "/ecosystem",
  "/network",
  "/l1",
  "/blog",
  "/branding-kumply",
] as const;

export const SLUG_ROUTES = {
  legal: ["privacy", "terms", "regulatory", "audit"],
  solutions: ["kyc", "kyb", "kya", "cross-l1"],
  developers: ["contracts", "api"],
} as const;

/** Pages with robots: noindex, left out of the sitemap. */
export const NOINDEX_ROUTES: readonly string[] = ["/branding-kumply"];

export function indexableRoutes(): { path: string; lastModified?: string }[] {
  return [
    ...STATIC_ROUTES.filter((r) => !NOINDEX_ROUTES.includes(r)).map((path) => ({ path })),
    ...Object.entries(SLUG_ROUTES).flatMap(([base, slugs]) =>
      slugs.map((slug) => ({ path: `/${base}/${slug}` }))
    ),
    { path: "/pitch" },
    ...BLOG_POSTS.map((p) => ({ path: `/blog/${p.slug}`, lastModified: p.date })),
  ];
}

/** True if some page can answer this path. A leading /en or /es is ignored. */
export function isKnownPath(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] === "en" || parts[0] === "es") parts.shift();
  if (parts.length <= 1) {
    return (STATIC_ROUTES as readonly string[]).includes(`/${parts[0] ?? ""}`);
  }
  const [base, slug] = parts;
  if (base === "blog") {
    const isPage = parts.length === 2 || (parts.length === 3 && parts[2].startsWith("opengraph-image"));
    return isPage && BLOG_POSTS.some((p) => p.slug === slug);
  }
  if (base === "check") return parts.length === 2 || (parts.length === 3 && slug === "agent");
  if (Object.hasOwn(SLUG_ROUTES, base)) {
    return parts.length === 2 && (SLUG_ROUTES[base as keyof typeof SLUG_ROUTES] as readonly string[]).includes(slug);
  }
  return false;
}
