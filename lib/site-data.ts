import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { getGalleryData } from "@/lib/gallery";
import { Testimonial } from "@/lib/models/Testimonial";

/** Fisher-Yates shuffle, returns a new array. */
export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** One random photo for each category that has photos. */
export async function getFeatured(limit = 8) {
  const { categories, images } = await getGalleryData();

  return categories
    .flatMap(({ id, name, slug }) => {
      const photos = images.filter((img) => img.categoryId === id);
      if (!photos.length) return [];
      const photo = photos[Math.floor(Math.random() * photos.length)];
      return [{ _id: id, name, slug, imageUrl: photo.url }];
    })
    .slice(0, limit);
}

/** Random photos for the services page, without the boudoir category. */
export async function getDomeImages(limit = 12) {
  const { images } = await getGalleryData();

  return shuffle(images.filter((img) => img.url && img.categorySlug !== "boudoir"))
    .slice(0, Math.max(0, limit))
    .map(({ id, url }) => ({ id, imageUrl: url }));
}

/** Reviews that may be shown on the website, newest first. */
export async function getPublicTestimonials() {
  await connectDB();
  // reviews from before approval existed have no status, and stay visible
  const testimonials = await Testimonial.find({ status: { $ne: "pending" } })
    .select("name quote src createdAt")
    .sort({ createdAt: -1 })
    .lean();

  return testimonials.map((t: any) => ({
    _id: String(t._id),
    name: t.name as string,
    quote: t.quote as string,
    src: t.src as string,
    createdAt: t.createdAt?.toISOString() as string | undefined,
  }));
}

/**
 * The public pages are built once and reused for an hour. Call this after a change in the
 * dashboard, so that the next visit shows it.
 */
export function refreshSite() {
  revalidatePath("/", "layout");
}
