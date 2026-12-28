import { connectDB } from "@/lib/mongodb";
import { Category } from "@/lib/models/Category";
import { Image } from "@/lib/models/Images";

export async function getGalleryData() {
  await connectDB();

  const categories = await Category.find().lean();

  const images = await Image.find()
    .populate("category", "name slug")
    .lean();

  const categoryPayload = categories.map((cat: any) => ({
    id: String(cat._id),
    name: cat.name,
    slug: cat.slug,
  }));

  const imagePayload = images.map((img: any) => ({
    id: String(img._id),
    url: img.url,
    // category is null when it was deleted: the image then shows only under "All"
    categoryId: img.category ? String(img.category._id) : "",
    categorySlug: img.category?.slug as string | undefined,
  }));

  return {
    categories: categoryPayload,
    images: imagePayload,
  };
}