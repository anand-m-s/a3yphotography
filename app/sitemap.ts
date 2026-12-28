import type { MetadataRoute } from "next";
import { getGalleryData } from "@/lib/gallery";
import { SITE_URL } from "@/lib/seo";

// rebuilt at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, images } = await getGalleryData();

  // categories without photos have nothing to show yet
  const categoryPages = categories
    .filter((c) => c.slug && images.some((img) => img.categoryId === c.id))
    .map((c) => `/gallery/${c.slug}`);

  return ["", "/gallery", ...categoryPages, "/services", "/about", "/contact"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
