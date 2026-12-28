// "use client";

// import GalleryPage from "../page"; // reuse your main component
// import { useParams } from "next/navigation";

// export default function CategoryGalleryWrapper() {
//   const params = useParams();
//   const slug = params.slug as string;

//   return <GalleryPage initialSlug={slug} />;
// }


import type { Metadata } from "next";
import GalleryPage from "../GalleryPage";
import { getGalleryData } from "@/lib/gallery";
import { pageMetadata } from "@/lib/seo";
import { shuffle } from "@/lib/site-data";
import { getCloudinaryOgImage } from "@/lib/utils/cloudinaryHelper";
type Props = {
  params: Promise<{ slug: string }>;
};

// rebuilt (and shuffled) at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

// build the page of every category in advance; new ones are built on their first visit
export async function generateStaticParams() {
  const { categories } = await getGalleryData();
  return categories.filter((c) => c.slug).map((c) => ({ slug: c.slug }));
}

// Title, description and sharing preview of each category
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { categories, images } = await getGalleryData();

  const category = categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase());

  // unknown category: the page shows the whole gallery, so keep it out of search results
  if (!category) {
    return {
      ...pageMetadata({
        title: "Gallery | A3Y Photography",
        description: "Explore our photography gallery.",
        path: "/gallery",
      }),
      alternates: undefined,
      robots: { index: false },
    };
  }

  const photos = images.filter((img) => img.categoryId === category.id);

  return pageMetadata({
    title: `${category.name} Photography | A3Y Photography`,
    description: `${category.name}: ${photos.length} ${photos.length === 1 ? "photo" : "photos"} by Abhishek Das of A3Y Photography, a photographer based in Paris and available beyond.`,
    path: `/gallery/${category.slug}`,
    image: photos[0] && {
      url: getCloudinaryOgImage(photos[0].url),
      alt: `${category.name} photography by Abhishek Das`,
    },
  });
}

export default async function CategoryGalleryPage({ params }: Props) {
  const { slug } = await params;
  const { categories, images } = await getGalleryData();

  // an unknown category shows the whole gallery
  const active = categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
  const photos = active ? images.filter((img) => img.categoryId === active.id) : images;

  return (
    <GalleryPage categories={categories} photos={shuffle(photos)} activeCategory={active?.id} />
  );
}
