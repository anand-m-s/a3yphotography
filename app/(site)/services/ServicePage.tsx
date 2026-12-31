"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import DomeGallery from "@/components/DomeGallery";
import { BookingForm } from "@/components/booking-form";
import { SplashCursorArea } from "@/components/splash-cursor-area";
import { formatPrice, type Package } from "@/lib/packages";
import { useEffect, useRef, useState } from "react";

export default function ServicesPage({
    images,
    packages,
}: {
    images: { src: string; alt: string }[];
    packages: Package[];
}) {

    // the dome depends on the screen size, so it is added once that is known
    const [isMobile, setIsMobile] = useState<boolean | null>(null);
    useEffect(() => setIsMobile(window.innerWidth < 768), []);

    const [selectedPackage, setSelectedPackage] = useState("");
    const bookingRef = useRef<HTMLElement>(null);

    const bookPackage = (title: string) => {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setSelectedPackage(title);
        bookingRef.current?.focus({ preventScroll: true });
        bookingRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    };


    return (
        <div className="min-h-dvh bg-background text-foreground">

            <section className="relative h-[80vh] flex items-center justify-center overflow-hidden  mx-auto mt-4 py-20 px-6 text-center">

                {/* Dome background */}
                <div className="absolute inset-0 ">
                    {isMobile !== null && images.length > 0 && (



                        <DomeGallery
                            images={images.slice(0, isMobile ? 8 : 12)}
                            fit={isMobile ? 0.5 : 0.6}
                            minRadius={isMobile ? 300 : 400}
                            segments={isMobile ? 10 : 16}
                            dragDampening={isMobile ? 0.85 : 1}
                            grayscale={false}
                            maxVerticalRotationDeg={10}
                            overlayBlurColor="transparent"
                        />

                    )}
                </div>
                {/* Overlay (visual only) */}



                <div
                    className="
                        absolute inset-0 pointer-events-none
                        bg-transparent
                        dark:bg-gradient-to-b
                        dark:from-black/30 dark:via-black/35 dark:to-black/70
                        "/>

                {/* Text */}
                <div className="relative z-10 text-center px-6 pointer-events-none">
                    <h1 className="text-4xl md:text-6xl font-serif mb-4">
                        Photography Services
                    </h1>

                    <p className="text-muted-foreground max-w-xl mx-auto">
                        Simple, transparent pricing tailored for capturing your best moments.
                    </p>
                </div>

            </section>

            {/* PRICING CARDS */}
            <section className="px-6 pb-20">
                <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6">

                    {packages.map((pkg) => (
                        <div
                            key={pkg._id}
                            // className={cn(
                            //     "rounded-3xl border p-6 flex flex-col justify-between transition-all duration-300",
                            //     "bg-white/50 dark:bg-neutral-900/60 backdrop-blur-xl",
                            //     pkg.highlight
                            //         ? "scale-105 border-black/20 dark:border-white/20 shadow-xl"
                            //         : "border-border hover:scale-[1.02]"
                            // )}
                            className={cn(
                                "rounded-3xl p-8 flex flex-col justify-between transition-all duration-500",
                                "bg-transparent border border-black/10 dark:border-white/10",
                                "hover:border-black/20 dark:hover:border-white/20",
                                "hover:shadow-xl hover:-translate-y-1"
                            )}
                        >
                            <div>
                                <h2 className="text-xl font-semibold mb-1">
                                    {pkg.title}
                                </h2>

                                <p className="text-sm text-muted-foreground mb-4">
                                    {pkg.duration}
                                </p>

                                <p className="text-3xl font-bold mb-6">
                                    {formatPrice(pkg)}
                                </p>

                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    {pkg.features.map((f, idx) => (
                                        <li key={idx}>• {f}</li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                type="button"
                                onClick={() => bookPackage(pkg.title)}
                                aria-label={`Book Now: ${pkg.title}`}
                                className="cursor-pointer mt-8 text-center py-3 rounded-xl bg-black text-white dark:bg-white dark:text-black text-sm font-medium transition hover:opacity-90"
                            >
                                Book Now
                            </button>
                        </div>
                    ))}

                </div>
            </section>

            {/* BOOKING FORM: reaches up into the empty space below the cards (-mt-20 pt-20), so
                the effect also shows above the form. The scroll margin makes up for it. */}
            <section
                id="booking"
                ref={bookingRef}
                tabIndex={-1}
                aria-label="Book a session"
                className="relative isolate overflow-clip -mt-20 pt-20 px-6 pb-20 -scroll-mt-16 focus:outline-none"
            >
                {/* no click splash here: it would burst out from behind the form's buttons */}
                <SplashCursorArea clickSplash={false} />
                <div className="relative z-10">
                    <BookingForm
                        packages={packages}
                        selectedPackage={selectedPackage}
                        onSelectPackage={setSelectedPackage}
                    />
                </div>
            </section>
            
        </div>
    );
}