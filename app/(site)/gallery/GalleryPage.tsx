"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { cn } from "@/lib/utils";
import Link from "next/link";

// loaded separately, as soon as someone is about to open a photo
const loadLightbox = () => import("@/components/lightbox/lightbox");
const Lightbox = dynamic(loadLightbox, { ssr: false });

type CategoryDoc = {
  id: string;
  name: string;
  slug: string;
};

type GalleryImage = {
  id: string;
  url: string;
  categoryId: string;
};

export default function GalleryPage({
  categories,
  photos: filteredPhotos,
  activeCategory = "all",
}: {
  categories: CategoryDoc[];
  photos: GalleryImage[];
  activeCategory?: string;
}) {


  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // build filter buttons (All + dynamic categories)
  const filterOptions = useMemo(
    () => [
      { id: "all", label: "All", href: "/gallery" },
      ...categories.map((cat) => ({
        id: cat.id,
        label: cat.name,
        href: `/gallery/${cat.slug}`,
      })),
    ],
    [categories]
  );



  const activeName = categories.find((c) => c.id === activeCategory)?.name;

  const describePhoto = (photo: GalleryImage) => {
    const category = categories.find((c) => c.id === photo.categoryId);
    return `${category ? `${category.name} ` : ""}photography by Abhishek Das`;
  };

  return (
    <div className="min-h-dvh pt-24 pb-16">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-serif text-4xl md:text-6xl font-light uppercase mb-2">
            Captured
            <span className="sr-only">
              : {activeName ? `${activeName} photography` : "photography"} by Abhishek Das
            </span>
          </h1>
        </div>

        {/* Category Filter */}
        <nav aria-label="Photo categories" className="flex flex-wrap justify-center gap-4 mb-16">
          {filterOptions.map((category) => (
            <Link
              key={category.id}
              href={category.href}
              aria-current={activeCategory === category.id ? "page" : undefined}
              className={cn(
                "px-6 py-2 rounded-full text-sm tracking-wide transition-all cursor-pointer",
                activeCategory === category.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {category.label}
            </Link>
          ))}
        </nav>

        {/* Photo Grid */}
        <div
          data-cursor="gallery"
          // className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 space-y-4">
          {filteredPhotos.map((photo, index) => (
            <button
              type="button"
              key={photo.id}
              aria-label={`Open photo ${index + 1} of ${filteredPhotos.length}: ${describePhoto(photo)}`}
              className="cursor-pointer relative w-full mb-4 overflow-hidden rounded-lg group"
              style={{ breakInside: "avoid" }}
              onPointerEnter={loadLightbox}
              onFocus={loadLightbox}
              onClick={() => setOpenIndex(index)}
            >
              {/* <div className="relative aspect-[4/5]"> */}
              <div className="relative w-full aspect-[4/5] overflow-hidden">
                <Image
                  src={photo.url}
                  alt={describePhoto(photo)}
                  fill
                  className=" object-cover transition-transform duration-500 group-hover:scale-105"
                  priority={index === 0}
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>

              <div className="absolute inset-0 bg-background/0 group-hover:bg-background/10 transition-colors duration-300" />
            </button>
          ))}

          {!filteredPhotos.length && (
            <p className="col-span-full text-center text-muted-foreground">
              No images in this category yet.
            </p>
          )}
        </div>
      </div>

      {openIndex !== null && (
        <Lightbox
          photos={filteredPhotos}
          startIndex={openIndex}
          describe={(index) => describePhoto(filteredPhotos[index])}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
}
