import { Metadata } from "next";
import ServicesPage from "./ServicePage";
import { getDomeImages } from "@/lib/site-data";

// rebuilt at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

export const metadata: Metadata = {
    title: "Photography Services | A3Y Photography",
    description:
        "Professional photography services in Paris including portraits, street photography, events and lifestyle sessions.",
};

export default async function Page() {
    const images = await getDomeImages();
    return <ServicesPage images={images.map((img) => ({ src: img.imageUrl, alt: "A3Y Photography" }))} />;
}
