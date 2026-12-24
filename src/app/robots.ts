import type { MetadataRoute } from "next";

const BASE_URL = "https://school-erp-topaz-five.vercel.app";

// The marketing pages stay crawlable on purpose. They carry a canonical pointing at
// unitywebworks.com/product-school-erp.html, and a crawler has to fetch a page to read
// that tag: disallowing them here would hide the canonical and leave this vercel.app
// address in search results with nothing behind it. Everything a visitor signs in to,
// and everything that is not a page, is kept out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/login",
        "/login/*",
        "/signup",
        "/portal/login",
        "/dashboard",
        "/dashboard/*",
        "/portal",
        "/portal/report-card",
        "/portal/report-card/*",
        "/api",
        "/api/*",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
