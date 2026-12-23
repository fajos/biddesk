import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.runbiddesk.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/support", "/login"],
        disallow: ["/dashboard", "/proposals/", "/profile", "/billing", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
