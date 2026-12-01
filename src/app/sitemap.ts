import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";

  const routes = [
    "",
    "/hizmetler",
    "/modeller",
    "/galeri",
    "/hakkimizda",
    "/iletisim",
    "/randevu",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/randevu" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/randevu" ? 0.9 : 0.8,
  }));
}
