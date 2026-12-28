import type { Metadata } from "next";
import GalleryPage from "./GalleryPage";
import { getGalleryData } from "@/lib/gallery";
import { shuffle } from "@/lib/site-data";

// rebuilt (and shuffled) at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

export const metadata: Metadata = {
 title: "Photography Gallery | A3Y Photography",
  description:
    "Explore the A3Y Photography portfolio featuring portraits, street photography, landscapes, and event photography captured across Paris.",
};

export default async function Page() {
  const { categories, images } = await getGalleryData();
  return <GalleryPage categories={categories} photos={shuffle(images)} />;
}
