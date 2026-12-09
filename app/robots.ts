import type { MetadataRoute } from "next";
import { IS_WEBSITE_SHUTDOWN } from "@/lib/site-shutdown";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://takeoff.genxcode.in"
  ).replace(/\/$/, "");

  if (IS_WEBSITE_SHUTDOWN) {
    return {
      rules: [
        {
          userAgent: "*",
          allow: ["/"],
          disallow: [
            "/auth",
            "/login",
            "/signup",
            "/register",
            "/dashboard",
            "/volunteer",
            "/admin",
            "/api/",
          ],
        },
      ],
      sitemap: `${baseUrl}/sitemap.xml`,
      host: baseUrl,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/auth", "/signup"],
        disallow: [
          "/dashboard",
          "/dashboard/",
          "/volunteer",
          "/volunteer/",
          "/admin",
          "/admin/",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}