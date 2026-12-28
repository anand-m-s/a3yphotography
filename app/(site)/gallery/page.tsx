import type { Metadata } from "next";
import GalleryPage from "./GalleryPage";
import { getGalleryData } from "@/lib/gallery";
import { pageMetadata } from "@/lib/seo";
import { shuffle } from "@/lib/site-data";

// rebuilt (and shuffled) at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Photography Gallery | A3Y Photography",
  description:
    "Explore the A3Y Photography portfolio by Abhishek Das: portraits, couples, weddings and more, photographed in Paris and beyond.",
  path: "/gallery",
});

export default async function Page() {
  const { categories, images } = await getGalleryData();
  return <GalleryPage categories={categories} photos={shuffle(images)} />;
}
