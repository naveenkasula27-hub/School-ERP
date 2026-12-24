import type { MetadataRoute } from "next";

const BASE_URL = "https://school-erp-topaz-five.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/dashboard/*",
        "/portal",
        "/portal/report-card",
        "/portal/report-card/*",
        "/login/forgot-password",
        "/login/reset-password",
        "/api",
        "/api/*",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
