import { Metadata } from "next";
import ServicesPage from "./ServicePage";
import { getPackages } from "@/lib/package-store";
import { formatPrice, getPriceRange } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";
import { getDomeImages } from "@/lib/site-data";

// rebuilt at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
    const range = getPriceRange(await getPackages());

    return pageMetadata({
        title: "Photography Services and Prices in Paris | A3Y Photography",
        description: `Photo sessions in Paris and beyond${range ? `, from ${formatPrice(range.lowest)}` : ""}. Compare the packages for portraits, couples and events, and book your date on WhatsApp.`,
        path: "/services",
    });
}

export default async function Page() {
    const [images, packages] = await Promise.all([getDomeImages(), getPackages()]);
    return (
        <ServicesPage
            images={images.map((img) => ({ src: img.imageUrl, alt: "A3Y Photography" }))}
            packages={packages}
        />
    );
}
