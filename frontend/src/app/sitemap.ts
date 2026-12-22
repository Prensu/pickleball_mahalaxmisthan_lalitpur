import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...site.nav.map((item) => item.href + "/")].map((path) => ({
    url: new URL(path, site.origin).href,
  }));
}
