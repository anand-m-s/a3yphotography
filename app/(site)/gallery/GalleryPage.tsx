"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useModalFocus } from "@/components/use-modal-focus";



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


  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const thumbContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileThumbContainerRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);
  const activeMobileThumbRef = useRef<HTMLButtonElement | null>(null);

  const lightboxRef = useRef<HTMLDivElement | null>(null);
  useModalFocus(lightboxRef, lightboxOpen);

  const [isZooming, setIsZooming] = useState(false);

  const [isZoomed, setIsZoomed] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [start, setStart] = useState({ x: 0, y: 0 });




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

  const currentPhoto = currentIndex === null ? undefined : filteredPhotos[currentIndex];
  const fullViewAlt = currentPhoto ? describePhoto(currentPhoto) : "";

  const goNext = () => {
    if (currentIndex === null) return;
    const next = (currentIndex + 1) % filteredPhotos.length;
    setCurrentIndex(next);
    setSelectedImage(filteredPhotos[next].url);
  };

  const goPrev = () => {
    if (currentIndex === null) return;
    const prev = (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
    setCurrentIndex(prev);
    setSelectedImage(filteredPhotos[prev].url);
  };

  useEffect(() => {
    if (!lightboxOpen) {
      document.body.style.overflow = "";
      return;
    }

    // Disable scroll
    document.body.style.overflow = "hidden";

    // Keyboard controls
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };

    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxOpen, currentIndex]);

  useEffect(() => {
    if (lightboxOpen) {
      requestAnimationFrame(() => setIsVisible(true));
    }
  }, [lightboxOpen]);

  const closeLightbox = () => {
    setIsVisible(false);
    setTimeout(() => {
      setLightboxOpen(false);
    }, 300);
  };

  useEffect(() => {
    if (!lightboxOpen) return;

    // push fake history entry
    window.history.pushState({ lightbox: true }, "");

    const handlePopState = () => {
      closeLightbox();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [lightboxOpen]);


  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    [activeThumbRef, activeMobileThumbRef].forEach(ref => {
      if (ref.current) {
        ref.current.scrollIntoView({
          behavior: calm ? "auto" : "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    });
  }, [currentIndex]);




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
              onClick={() => {

                setSelectedImage(photo.url);
                setCurrentIndex(index);
                setLightboxOpen(true);
              }}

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

      {/* Fullscreen Lightbox */}

      {lightboxOpen && selectedImage && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          tabIndex={-1}
          className={cn(
            "focus:outline-none fixed inset-0 z-[9999] bg-black/95 backdrop-blur-xl",
            "transition-all duration-300 ease-out",
            isVisible
              ? "opacity-100 scale-100"
              : "opacity-0 scale-[0.96]"
          )}
          onClick={() => closeLightbox()}
        >

          <p className="sr-only" aria-live="polite">
            Photo {(currentIndex ?? 0) + 1} of {filteredPhotos.length}
          </p>

          {/* phones: only for screen readers and keyboards; others tap the photo */}
          <div className="md:hidden absolute top-4 left-4 z-[10000] text-white">
            <button type="button" onClick={() => closeLightbox()} className="sr-only focus-visible:not-sr-only">
              Close
            </button>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={() => closeLightbox()}
            className="hidden md:block
                cursor-pointer fixed top-6 right-6 z-[10000]
                text-white/90 hover:text-white 
                text-2xl md:text-4xl font-light

                /* --- ANIMATIONS --- */
                animate-[float_3s_ease-in-out_infinite, pulseGlow_4s_ease-in-out_infinite]

                /* hover interaction */
                transition-all duration-200 ease-out
                hover:scale-125 hover:rotate-6
                hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.45)]
              "

            /* MAGNETIC EFFECT */
            onMouseMove={(e) => {
              const btn = e.currentTarget;
              const rect = btn.getBoundingClientRect();
              const x = (e.clientX - rect.left - rect.width / 2) / 6;
              const y = (e.clientY - rect.top - rect.height / 2) / 6;

              btn.style.transform = `translate(${x}px, ${y}px) scale(1.15) rotate(3deg)`;
            }}
            onMouseLeave={(e) => {
              const btn = e.currentTarget;
              btn.style.transform = "";
            }}
          >
            ✕
          </button>

          {/* MOBILE VERSION  */}

          <div
            className="flex md:hidden items-center justify-center 
                        w-full h-full select-none
                        p-4 animate-fadeIn "
            // onClick={() => closeLightbox()}


            onTouchStart={(e) => {
              const el = e.currentTarget as any;

              el.isPinching = e.touches.length > 1;

              if (e.touches.length !== 1) return;

              el.startX = e.touches[0].clientX;
            }}

            onTouchMove={(e) => {
              const el = e.currentTarget as any;

              if (e.touches.length > 1) {
                el.isPinching = true;
                setIsZooming(true);
              }
            }}


            onTouchEnd={(e) => {
              const el = e.currentTarget as any;

              if (el.isPinching) {
                el.startX = null;
                el.isPinching = false;

                setTimeout(() => setIsZooming(false), 120);
                return;
              }

              if (e.changedTouches.length !== 1) return;

              const startX = el.startX;
              if (startX == null) return;

              const diff = e.changedTouches[0].clientX - startX;

              if (Math.abs(diff) > 50) {
                e.stopPropagation();
                diff > 0 ? goPrev() : goNext();
              }

              el.startX = null;
            }}
          >
            {/* Fullscreen Image */}
            <div className="relative w-screen min-h-dvh max-w-screen max-h-screen overflow-hidden">
              <Image
                src={selectedImage}
                alt={fullViewAlt}
                fill
                className="object-contain"
                // sizes="100vw"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
              />
            </div>


            {/* MOBILE PREVIEW STRIP */}
            <div
              // className="md:hidden absolute bottom-4 left-0 right-0 px-4"
              className={cn(
                "md:hidden absolute bottom-4 left-0 right-0 px-4 transition-all duration-200 ease-out",
                isZooming
                  ? "opacity-0 translate-y-4 pointer-events-none"
                  : "opacity-100 translate-y-0"
              )}
              ref={mobileThumbContainerRef}
            >
              <div className="flex gap-3 overflow-x-auto pb-2
              touch-pan-x
              scrollbar-hide     
              snap-x snap-mandatory               
                    [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]
                    /* Webkit prefix for compatibility */
                    [-webkit-mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
              >
                {filteredPhotos.map((photo, index) => (
                  <button
                    type="button"
                    key={photo.id}
                    aria-label={`Photo ${index + 1}`}
                    aria-current={index === currentIndex}
                    ref={index === currentIndex ? activeMobileThumbRef : null}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIndex(index);
                      setSelectedImage(photo.url);
                    }}
                    className={cn(
                      "relative h-12 w-16 flex-shrink-0 rounded-lg overflow-hidden transition-all",
                      index === currentIndex
                        ? "ring-2 ring-white scale-105"
                        : "opacity-60"
                    )}
                  >
                    <Image
                      src={photo.url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>


          {/* desktop lightbox */}


          {/* DESKTOP LIGHTBOX WRAPPER */}
          <div className="hidden md:flex flex-col items-center justify-between w-full h-full p-6 select-none animate-fadeIn"
            onClick={() => closeLightbox()}>

            {/* TOP/CENTER SECTION: FULLSCREEN IMAGE */}
            <div className="relative w-full flex-grow flex items-center justify-center mb-28">
              {/* LEFT ARROW */}
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                className="absolute cursor-pointer left-0 text-white/70 hover:text-white text-9xl z-[50] transition-colors"
              >
                ‹
              </button>

              {/* <div className="relative w-full h-full max-w-[80vw] max-h-[80vh]"> */}
              {/* <div className="relative w-full h-full max-w-[95vw] max-h-[90vh]"> */}
              <div
                className="relative w-full h-full max-w-[95vw] max-h-[90vh] overflow-hidden cursor-zoom-in"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed(!isZoomed);
                  setPosition({ x: 0, y: 0 });
                }}
                onMouseDown={(e) => {
                  if (!isZoomed) return;
                  setIsDragging(true);
                  setStart({ x: e.clientX - position.x, y: e.clientY - position.y });
                }}
                onMouseMove={(e) => {
                  if (!isDragging || !isZoomed) return;
                  setPosition({
                    x: e.clientX - start.x,
                    y: e.clientY - start.y,
                  });
                }}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
              >

                {/* <Image
                  src={selectedImage}
                  alt="Full view"
                  fill
                  className="object-contain rounded-xl"
                  // sizes="100vw"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
                // priority
                /> */}


                <Image
                  src={selectedImage}
                  alt={fullViewAlt}
                  fill
                  draggable={false}
                  className={cn(
                    "object-contain rounded-xl transition-transform duration-300 ease-out select-none",
                    isZoomed ? "cursor-grab" : ""
                  )}
                  style={{
                    transform: isZoomed
                      ? `scale(2) translate(${position.x / 2}px, ${position.y / 2}px)`
                      : "scale(1) translate(0,0)",
                  }}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
                />

              </div>

              {/* RIGHT ARROW */}
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                className="absolute cursor-pointer right-0 text-white/70 hover:text-white text-9xl z-[50] transition-colors"
              >
                ›
              </button>
            </div>

            {/* BOTTOM SECTION: THUMBNAIL RAIL */}
            <div
              ref={thumbContainerRef}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[85vw] max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="flex gap-2 overflow-x-auto px-6 py-3
                 bg-black/60 backdrop-blur-md rounded-2xl
                 scrollbar-hide
                 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]
                 [-webkit-mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
              >
                {filteredPhotos.map((photo, index) => (
                  <button
                    type="button"
                    key={photo.id}
                    aria-label={`Photo ${index + 1}`}
                    aria-current={index === currentIndex}
                    ref={index === currentIndex ? activeThumbRef : null}
                    onClick={() => {
                      setCurrentIndex(index);
                      setSelectedImage(photo.url);
                    }}
                    className={cn(
                      "relative h-14 w-20 cursor-pointer flex-shrink-0 rounded-md overflow-hidden transition-all duration-300",
                      index === currentIndex
                        ? "ring-2 ring-white scale-110 z-10"
                        : "opacity-40 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={photo.url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="100px"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )
      }
    </div >
  );
}



