"use client";

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"
import { AnimatedTestimonials } from "@/components/ui/animated-testimonials"
import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import { TestimonialForm } from "@/components/testimonial-form"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils";



export default function HomePage() {
  const { theme } = useTheme()

  type TestimonialDoc = {
    _id: string
    name: string
    quote: string
    src: string
    createdAt?: string
  }

  type FeaturedCategory = {
    _id: string;
    name: string;
    slug: string;
    imageUrl: string;
  };

  const [testimonialsData, setTestimonialsData] = useState<TestimonialDoc[]>([])
  const [loadingTestimonials, setLoadingTestimonials] = useState(true)
  const [featured, setFeatured] = useState<FeaturedCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  const [showIntro, setShowIntro] = useState(false)


  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const previewCount = isDesktop ? 8 : 5;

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



  useEffect(() => {
    async function fetchFeatured() {
      const res = await fetch("/api/featured");
      const json = await res.json();

      const data = json.data || [];


      setFeatured(data);
      setIsLoading(false);
    }

    fetchFeatured();
  }, []);



  // simple Fisher–Yates shuffle
  function shuffleArray<T>(array: T[]): T[] {
    const arr = [...array]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const res = await fetch("/api/testimonials")
        if (!res.ok) {
          console.error("Failed to fetch testimonials")
          return
        }

        const json = await res.json()
        if (!json.success) {
          console.error("API error:", json.message)
          return
        }

        const shuffled = shuffleArray<TestimonialDoc>(json.data)
        setTestimonialsData(shuffled)
      } catch (err) {
        console.error("Error loading testimonials:", err)
      } finally {
        setLoadingTestimonials(false)
      }
    }

    fetchTestimonials()
  }, [])



  return (
    <div className="min-h-dvh ">
      {/* Hero Section */}
      <section className="relative min-h-dvh overflow-hidden flex items-center justify-center">

        {/* BACKGROUND IMAGE */}
        {/* <div
          className="absolute inset-0 bg-center bg-cover bg-black animate-heroImage"
          style={{
            backgroundImage: `url('/gallery/Aby/_MG_8432.jpg')`,
          }}
        /> */}


        <Image
          src="/gallery/Aby/_MG_8432.jpg"
          alt="Paris photography by A3Y"
          fill
          priority
          // className="object-cover absolute inset-0 bg-center bg-cover bg-black animate-heroImage"
          className="absolute inset-0 bg-center bg-cover bg-black animate-heroImage object-cover"
        />


        {/* GRADIENT OVERLAY */}
        {/* <div
          className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/60 pointer-events-none" /> */}
        <div
          className="
                    absolute inset-0
                    bg-gradient-to-b
                    from-black/30 via-black/35 to-black/70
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

          <Button asChild size="lg">
            <Link href="/gallery"
              className="tracking-widest uppercase text-sm font-light"
            >Explore Gallery</Link>
          </Button>
          <br />
          <Button asChild size="lg">
            <Link href="/contact"
              className="tracking-widest uppercase text-sm font-light mt-5"
            >Book now</Link>
          </Button>
        </div>
        <div
          onClick={() => {
            window.scrollTo({
              top: window.innerHeight,
              behavior: "smooth",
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

        </div>

      </section>




      {/* Introduction Section */}
      <section className="py-16 md:py-24 shadow-2xl">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">

            {/* <h2
              className="font-serif text-3xl md:text-5xl mb-8 text-balance">
              Hello, I&apos;m Abhishek Das
            </h2> */}
            <div
              className="mb-8"
            >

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
            {isLoading
              ? Array.from({ length: previewCount }).map((_, i) => (
                <div key={i} className="relative overflow-hidden rounded-sm">
                  <div className="skeleton-shimmer w-full" style={{ aspectRatio: "3 / 4" }} />
                  <div className="p-2 flex justify-center">
                    <div className="skeleton-shimmer h-4 w-2/3 rounded-full" />
                  </div>
                </div>
              ))
              : featured.slice(0, previewCount).map((cat) => (
                <Link
                  key={cat._id}
                  href={`/gallery/${cat.slug}`}
                  className="group relative overflow-hidden rounded-sm"
                >
                  <div className="relative w-full" style={{ aspectRatio: "3 / 4" }}>
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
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



          {/* <div className="text-center mt-3.5">
            <Button asChild size="lg">
              <Link href="/gallery">View Full Gallery</Link>
            </Button>
          </div> */}
          <div className="text-center mt-3.5">
            <p className="text-sm mb-4 tracking-widest">
              Explore all photography packages and services
            </p>
            <Link
              href="/services"
              className="tracking-widest uppercase inline-block px-5 py-2.5 rounded-sm border border-black dark:border-white text-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition"
            >
              View All Services
            </Link>
          </div>
        </div>
      </section>



      <section className="md:py-20">
        <div className="container mx-auto px-1">
          <p className="text-center uppercase tracking-widest text-muted-foreground md:mt-0 mt-20">
            Testimonials
          </p>
          <div className="relative min-h-[872px] md:min-h-[550px] overflow-hidden">
            {loadingTestimonials ? (
              <div className="mx-auto max-w-sm px-4 py-20 md:max-w-4xl md:px-8 lg:px-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-20">

                  {/* Image placeholder */}
                  <div className="relative h-80 w-full rounded-3xl bg-muted/70 animate-pulse" />

                  {/* Text placeholder */}
                  <div className="flex flex-col justify-between py-2 space-y-4">
                    <div className="h-6 w-1/3 rounded bg-muted animate-pulse" />
                    <div className="space-y-3">
                      <div className="h-4 w-full rounded bg-muted animate-pulse" />
                      <div className="h-4 w-5/6 rounded bg-muted animate-pulse" />
                      <div className="h-4 w-4/6 rounded bg-muted animate-pulse" />
                    </div>

                    {/* Buttons placeholder (desktop only) */}
                    <div className="hidden md:flex gap-4 pt-12">
                      <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
                      <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            ) : testimonialsData.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No testimonials yet. Add the first one on the right.
              </p>
            ) : (
              <AnimatedTestimonials testimonials={testimonialsData} />

            )}
          </div>
        </div>
      </section>


      <section className="py-24 md:py-24 bg-muted/45 rounded-4xl">
        <div className="container mx-auto px-3">
          <div className="w-full">
            <TestimonialForm />
          </div>


        </div>
      </section>

      {/* Call to Action */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-5xl mb-6 text-balance">
              Let&apos;s Create Something Beautiful Together
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Whether you&apos;re looking for portrait sessions, event coverage, or
              custom photography projects, I&apos;d love to hear from you.
            </p>
            <Button asChild size="lg">
              <Link href="/contact">Get in Touch</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
