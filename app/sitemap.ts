import type { MetadataRoute } from "next";
import { IS_WEBSITE_SHUTDOWN } from "@/lib/site-shutdown";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://takeoff.genxcode.in"
  ).replace(/\/$/, "");

  const lastModified = new Date();

  if (IS_WEBSITE_SHUTDOWN) {
    return [
      {
        url: baseUrl,
        lastModified,
        changeFrequency: "monthly",
        priority: 1.0,
      },
    ];
  }

  const publicRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/auth", changeFrequency: "weekly", priority: 0.8 },
    { path: "/signup", changeFrequency: "weekly", priority: 0.7 },
  ];

  return publicRoutes.map(({ path, changeFrequency, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}