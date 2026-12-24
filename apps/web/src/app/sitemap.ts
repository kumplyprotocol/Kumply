import type { MetadataRoute } from "next";
import { indexableRoutes } from "@/lib/site-routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexableRoutes().map(({ path, lastModified }) => ({
    url: `https://kumply.xyz${path === "/" ? "" : path}`,
    ...(lastModified ? { lastModified } : {}),
  }));
}
