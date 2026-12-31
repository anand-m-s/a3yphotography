"use client";

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AnimatedTestimonials } from "@/components/ui/animated-testimonials"
import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import { TestimonialForm } from "@/components/testimonial-form"
import { SplashCursorArea } from "@/components/splash-cursor-area"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils";
import { GOOGLE_PROFILE_URL } from "@/lib/links";



type Testimonial = {
  _id: string
  name: string
  quote: string
  src: string
}

type FeaturedCategory = {
  _id: string
  name: string
  slug: string
  imageUrl: string
}

// on phones held upright the photo is drawn about 1.5 times as wide as the screen is high
const HERO_SIZES = "(max-width: 767px) and (orientation: portrait) 150vh, 100vw";

export default function HomePage({
  featured,
  testimonials,
}: {
  featured: FeaturedCategory[]
  testimonials: Testimonial[]
}) {
  const [showIntro, setShowIntro] = useState(false)

  const words = [
    {
      text: "Hello",
    },
    {
      text: "I'm",
    },
    {
      text: "Abhishek",
      className: "text-slate-700 dark:text-slate-300",
    },
    {
      text: "Das",
      className: "text-slate-700 dark:text-slate-300",
    }

  ];

  const intro = [
    { text: "I'm" },
    { text: "a" },
    { text: "photographer" },
    { text: "based" },
    { text: "in" },
    { text: "Paris.", className: "text-slate-700 dark:text-slate-300" },

    { text: "I" },
    { text: "capture" },
    { text: "people" },
    { text: "and" },
    { text: "moments" },
    { text: "as" },
    { text: "they" },
    { text: "truly" },
    { text: "are," },

    { text: "natural," },
    { text: "warm," },
    { text: "and" },
    { text: "full" },
    { text: "of" },
    { text: "life." },

    { text: "Every" },
    { text: "photograph" },
    { text: "I" },
    { text: "create" },
    { text: "is" },
    { text: "meant" },
    { text: "to" },
    { text: "feel" },
    { text: "real," },

    { text: "honest," },
    { text: "and" },
    { text: "unforgettable.", className: "text-slate-700 dark:text-slate-300" },
  ];



  const ctaImages =
    featured.length > 0
      ? featured.map((cat) => ({
        src: cat.imageUrl,
        alt: `${cat.name} photography by Abhishek Das`,
      }))
      : [
        {
          src: "/gallery/Aby/_MG_8432.webp",
          alt: "White swan on dark blue water, photographed by Abhishek Das",
        },
      ];

  const [ctaIndex, setCtaIndex] = useState(0);

  useEffect(() => {
    const count = ctaImages.length;
    if (count <= 1) return;

    // Pick a random starting image after hydration to avoid SSR mismatch
    setCtaIndex(Math.floor(Math.random() * count));

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;

    const id = window.setInterval(() => {
      setCtaIndex((prev) => (prev + 1) % count);
    }, 6500);

    return () => window.clearInterval(id);
  }, [ctaImages.length]);



  return (
    <div className="min-h-dvh ">
      {/* Hero Section */}
      {/* svh, not dvh: dvh changes when a phone's address bar hides or returns, and the hero would jump */}
      <section className="relative min-h-svh overflow-hidden flex items-center justify-center">
        {/* fills the hero; on phones held upright, globals.css moves it so that the swan shows
            below the buttons */}
        <div className="hero-photo absolute inset-0">
          <Image
            src="/gallery/Aby/_MG_8432.webp"
            alt="White swan on dark blue water, photographed by Abhishek Das"
            fill
            priority
            loading="eager"
            sizes={HERO_SIZES}
            // className="object-cover absolute inset-0 bg-center bg-cover bg-black animate-heroImage"
            className="absolute inset-0 bg-center bg-cover bg-black animate-heroImage object-cover"
          />
          {/* phones only: the same file upside down, so the water goes on above the photo */}
          <div aria-hidden="true" className="hero-photo-mirror hidden relative">
            <Image
              src="/gallery/Aby/_MG_8432.webp"
              alt=""
              fill
              loading="eager"
              sizes={HERO_SIZES}
              className="animate-heroImage object-cover"
            />
          </div>
        </div>


        {/* GRADIENT OVERLAY */}
        {/* <div
          className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/60 pointer-events-none" /> */}
        <div
          className="
                    absolute inset-0
                    bg-gradient-to-b
                    from-black/30 via-black/35 to-black/70
                    max-md:portrait:from-black/45 max-md:portrait:via-black/50 max-md:portrait:to-black/20
                    pointer-events-none
                  "
        />


        {/* CONTENT */}

        <div className="relative z-10 container mx-auto px-6 text-center animate-fadeIn">

          {/* <h1 className="font-serif text-5xl md:text-6xl mb-6 text-balance"> */}
          <h1 className="sr-only">
            A3Y Photography | Professional Photographer in Paris
          </h1>
          <h2
            className="
                        font-serif text-5xl md:text-6xl mb-6 text-balance
                        text-white
                        drop-shadow-[0_2px_14px_rgba(0,0,0,0.6)]
                      "
          >


            Capturing Moments,<br />Creating Memories
          </h2>



          {/* <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 text-balance"> */}
          <p
            // className="
            //           text-lg max-w-2xl mx-auto mb-8 text-balance
            //           text-white/80
            //         "
            className="sr-only"
          >
            Paris based photographer specializing in authentic storytelling through the lens
          </p>

          {/* <Button asChild size="lg">
            <Link href="/gallery"
              className="tracking-widest uppercase text-sm font-light"
            >Explore Gallery</Link>
          </Button>
          <br />
          <Button asChild size="lg">
            <Link href="/services#booking"
              className="tracking-widest uppercase text-sm font-light mt-5"
            >Book a Session</Link>
          </Button> */}

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="rounded-sm bg-white text-neutral-950 hover:bg-white/90 shadow-lg transition-all duration-300"
            >
              <Link
                href="/gallery"
                className="tracking-widest uppercase text-sm font-light"
              >
                Explore Gallery
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-sm border-white/60 bg-white/10 text-white backdrop-blur-sm hover:bg-white hover:text-neutral-950 hover:border-white dark:border-white/60 dark:bg-white/10 dark:text-white dark:hover:bg-white dark:hover:text-neutral-950 dark:hover:border-white shadow-lg transition-all duration-300"
            >
              <Link
                href="/services#booking"
                className="tracking-widest uppercase text-sm font-light"
              >
                Book a Session
              </Link>
            </Button>
          </div>

        </div>
        <button
          type="button"
          onClick={(e) => {
            const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({
              // the end of the hero; the screen is higher than that while the address bar is hidden
              top: e.currentTarget.closest("section")?.offsetHeight,
              behavior: calm ? "auto" : "smooth",
            });
          }}
          className="cursor-pointer absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-bounce"
        >

          <span className="text-white/70 text-xs tracking-widest uppercase">
            Scroll
          </span>

          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-white/80"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>

        </button>

      </section>




      {/* Introduction Section */}
      {/* The effect is held by the inner div: on the section itself, "relative" would lift the
          shadow above the next section */}
      <section className="shadow-2xl">
        <div className="relative isolate overflow-clip py-16 md:py-24">
          <SplashCursorArea behindText />
          <div className="relative z-10 container mx-auto px-6">
            <div className="max-w-4xl mx-auto">

              {/* <h2
                className="font-serif text-3xl md:text-5xl mb-8 text-balance">
                Hello, I&apos;m Abhishek Das
              </h2> */}
              <div
                className="mb-8"
              >
                <h2 className="sr-only">Hello, I&apos;m Abhishek Das</h2>
                <TypewriterEffect
                  words={words}
                  onComplete={() => setShowIntro(true)}
                  speed={0.04}
                />
              </div>

              <div className="space-y-6 text-lg leading-relaxed text-muted-foreground min-h-[120px]">
                <div
                  className={cn(
                    "transition-opacity duration-300",
                    showIntro ? "opacity-100" : "opacity-0"
                  )}
                >
                  <TypewriterEffect
                    words={intro}
                    speed={0.023}
                    className="text-xl md:text-xl font-normal"
                  />
                </div>

                <section aria-label="Introduction">
                  <p className="sr-only">
                    I'm a photographer based in Paris. I capture people and moments as they truly are, natural, warm, and full of life. Every photograph I create is meant to feel real, honest, and unforgettable.
                  </p>
                </section>


              </div>
              <div className="mt-12 text-center">
                <Button asChild variant="outline" size="lg">
                  <Link href="/about">Learn More About Me</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Work Preview */}
      <section className="py-24 md:py-24 bg-muted/45 rounded-4xl">
        <div className="container mx-auto px-4">
          <div className="text-center mb-11">
            <h2 className="font-serif text-3xl md:text-5xl mb-6">
              Featured
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {featured.map((cat, i) => (
              <Link
                key={cat._id}
                href={`/gallery/${cat.slug}`}
                className={cn(
                  "group relative overflow-hidden rounded-sm",
                  i >= 5 && "hidden md:block" // phones show five
                )}
              >
                <div className="relative w-full" style={{ aspectRatio: "3 / 4" }}>
                  <Image
                    src={cat.imageUrl}
                    alt={`${cat.name} photography by Abhishek Das`}
                    fill
                    sizes="(max-width: 768px) 100vw,
                   (max-width: 1024px) 50vw,
                   25vw"
                    className="object-cover"
                  />
                </div>

                <div
                  // className="absolute bottom-0 left-0 right-0 p-6"
                  className="p-2 tracking-widest flex justify-center"
                >
                  <h3 className="font-serif text-2xl text-foreground">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>



          <div className="text-center tracking-widest mt-3.5">
            <Button asChild size="lg">
              <Link href="/gallery">View Full Gallery</Link>
            </Button>
          </div>
          {/* <div className="text-center mt-3.5">
            <p className="text-sm mb-4 tracking-widest">
              Explore all photography packages and services
            </p>
            <Link
              href="/services"
              className="tracking-widest uppercase inline-block px-5 py-2.5 rounded-sm border border-black dark:border-white text-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition"
            >
              Explore Packages
            </Link>
          </div> */}
        </div>
      </section>



      <section className="md:py-20">
        <div className="container mx-auto px-1">
          <h2 className="text-center uppercase tracking-widest text-muted-foreground md:mt-0 mt-20">
            Testimonials
          </h2>
          <div className="relative overflow-hidden">
            {testimonials.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No testimonials yet. Add the first one on the right.
              </p>
            ) : (
              <AnimatedTestimonials testimonials={testimonials} />

            )}
          </div>
          <div className="text-center mb-20 md:mb-0">
            <a
              href={GOOGLE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm tracking-widest underline underline-offset-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              Read more reviews on Google
            </a>
          </div>

        </div>
      </section>


      <section className="relative isolate overflow-clip py-24 md:py-24 bg-muted/45 rounded-4xl">
        {/* no click splash here: it would burst out from behind the form's buttons */}
        <SplashCursorArea clickSplash={false} />
        <div className="relative z-10 container mx-auto px-3">
          <div className="w-full">
            <TestimonialForm />
          </div>


        </div>
      </section>



      <section className="relative isolate overflow-clip py-28 md:py-40 bg-neutral-950 text-white">
        {ctaImages.map((img, i) => (
          <Image
            key={`${img.src}-${i}`}
            src={img.src}
            alt={i === ctaIndex ? img.alt : ""}
            fill
            sizes="100vw"
            aria-hidden={i !== ctaIndex}
            className={cn(
              "object-cover object-[50%_35%] transition-all duration-[1800ms] ease-in-out",
              i === ctaIndex
                ? "opacity-100 scale-105"
                : "opacity-0 scale-100 pointer-events-none"
            )}
          />
        ))}

        {/* Contrast scrim + subtle vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,0,0,0.55)_100%)] pointer-events-none"
        />

        <SplashCursorArea theme="dark" allowTouch />

        <div className="relative z-10 container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-[11px] uppercase tracking-[0.32em] text-white/75 mb-6 font-light">
              Inquiries &amp; Bookings
            </p>
            <h2 className="font-serif font-light text-4xl sm:text-5xl md:text-6xl leading-[1.1] tracking-tight mb-6 text-balance drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
              Let&apos;s Create Something Beautiful Together
            </h2>
            <div className="mx-auto w-14 h-px bg-white/40 mb-7" />
            <p className="text-base md:text-lg text-white/80 font-light max-w-xl mx-auto mb-10 leading-relaxed">
              Whether you&apos;re looking for portrait sessions, event coverage,
              or custom photography projects, I&apos;d love to hear from you.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto min-w-[200px] h-12 rounded-sm bg-white text-neutral-950 hover:bg-white/90 tracking-[0.2em] uppercase text-xs font-medium shadow-lg transition-all duration-300"
              >
                <Link href="/contact">Get in Touch</Link>
              </Button>
              <Link
                href="/services"
                className="text-xs uppercase tracking-[0.2em] text-white/80 hover:text-white underline underline-offset-8 decoration-white/40 hover:decoration-white transition-colors"
              >
                Explore Packages
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

