import { Metadata } from "next";
import ServicesPage from "./ServicePage";
import { packages } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";
import { getDomeImages } from "@/lib/site-data";

// rebuilt at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
    title: "Photography Services and Prices in Paris | A3Y Photography",
    description: `Photo sessions in Paris and beyond, from ${packages[0].price}. Compare the packages for portraits, couples and events, and book your date on WhatsApp.`,
    path: "/services",
});

export default async function Page() {
    const images = await getDomeImages();
    return <ServicesPage images={images.map((img) => ({ src: img.imageUrl, alt: "A3Y Photography" }))} />;
}
