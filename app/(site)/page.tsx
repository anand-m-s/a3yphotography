import type { Metadata } from "next";
import HomePage from "./HomePage";
import { getPackages } from "@/lib/package-store";
import { businessJsonLd, pageMetadata } from "@/lib/seo";
import { getFeatured, getPublicTestimonials, shuffle } from "@/lib/site-data";

// rebuilt at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

const base = pageMetadata({
  title: "A3Y Photography | Abhishek Das – Paris Photographer",
  description:
    "A3Y Photography by Abhishek Das, a Paris photographer for portraits, couples, weddings and events, in Paris and beyond. See the work and book a session.",
  path: "/",
});

// text of the link preview
const previewText =
  "Discover A3Y Photography by Paris photographer Abhishek Das, featuring portraits, street, landscape, and event photography.";

export const metadata: Metadata = {
  ...base,

  openGraph: {
    ...base.openGraph,
    title: "A3Y Photography | Abhishek Das Paris Photographer",
    description: previewText,
  },

  twitter: { ...base.twitter, description: previewText },

  keywords: [
    "A3Y Photography",
    "Abhishek Das",
    "Paris Photographer",
    "Photographer in Paris",
    "Portrait Photographer",
    "Street Photography",
    "Landscape Photography",
    "Event Photography",
    "Photography Paris",
  ],
};

export default async function Page() {
  const [featured, testimonials, packages] = await Promise.all([
    getFeatured(),
    getPublicTestimonials(),
    getPackages(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(businessJsonLd(packages)).replace(/</g, "\\u003c"),
        }}
      />
      <HomePage featured={featured} testimonials={shuffle(testimonials)} />
    </>
  );
}