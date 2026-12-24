import type { MetadataRoute } from "next";

const BASE_URL = "https://school-erp-topaz-five.vercel.app";

// Only pages worth landing on. Sign-in pages were listed here and disallowed in
// robots.ts at the same time, which asks a crawler to fetch what it has been told to
// skip.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/solutions`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
