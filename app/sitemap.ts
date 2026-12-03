import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages: Array<[string, number]> = [
    ["/", 1],
    ["/demo", 0.8],
    ["/login", 0.5],
    ["/privaatsus", 0.3],
    ["/tingimused", 0.3],
  ];
  return pages.map(([path, priority]) => ({ url: `${base}${path}`, changeFrequency: "monthly", priority }));
}
