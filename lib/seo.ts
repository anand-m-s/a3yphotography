import type { Metadata } from "next";
import { WHATSAPP_NUMBER } from "@/lib/booking";
import { GOOGLE_PROFILE_URL } from "@/lib/links";
import { CURRENCIES, formatPrice, getPriceRange, type Package } from "@/lib/packages";

export const SITE_URL = "https://a3yphotography.com";
const SITE_NAME = "A3Y Photography";

const DEFAULT_IMAGE = { url: "/icons/icon-512.png", width: 512, height: 512, alt: SITE_NAME };

/** Title, description, canonical address and sharing preview of one page. */
export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
}): Metadata {
  const images = [image ? { width: 1200, height: 630, ...image } : DEFAULT_IMAGE];

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** "€120 - €350"; left out without packages. */
function priceRange(packages: Package[]) {
  const range = getPriceRange(packages);
  return range && { priceRange: `${formatPrice(range.lowest)} - ${formatPrice(range.highest)}` };
}

/** Tells search engines what the business is, where it is and what it offers. */
export const businessJsonLd = (packages: Package[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ["A3Y", "a3yphotography"],
      publisher: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#business`,
      name: SITE_NAME,
      description: "Photographer based in Paris, available in Paris and beyond.",
      url: SITE_URL,
      logo: `${SITE_URL}/icons/icon-512.png`,
      image: `${SITE_URL}/og.jpg`,
      telephone: `+${WHATSAPP_NUMBER}`,
      email: "aby.7269@gmail.com",
      address: { "@type": "PostalAddress", addressLocality: "Paris", addressCountry: "FR" },
      hasMap: GOOGLE_PROFILE_URL,
      ...priceRange(packages),
      founder: { "@type": "Person", name: "Abhishek Das", jobTitle: "Photographer" },
      sameAs: [
        "https://www.instagram.com/aby7269/",
        "https://www.facebook.com/aby7269",
        "https://www.behance.net/aby7269",
      ],
      ...(packages.length > 0 && {
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Photography packages",
          itemListElement: packages.map((pkg) => ({
            "@type": "Offer",
            price: String(pkg.price),
            priceCurrency: CURRENCIES[pkg.currency],
            url: `${SITE_URL}/services`,
            itemOffered: {
              "@type": "Service",
              name: pkg.title,
              description: [pkg.duration, ...pkg.features].join(", "),
            },
          })),
        },
      }),
    },
  ],
});
