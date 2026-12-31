import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ContainerScroll, TiltedFrame } from "@/components/ui/container-scroll-animation"
import { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { SplashCursorArea } from "@/components/splash-cursor-area"

export const metadata: Metadata = pageMetadata({
  title: "About Abhishek Das, Paris Photographer | A3Y Photography",
  description:
    "Meet Abhishek Das, the photographer behind A3Y Photography. Originally from Kerala, India, and now based in Paris, France.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="relative isolate overflow-clip min-h-dvh pt-24 pb-16">
      <SplashCursorArea behindText />
      <div className="relative z-10 container mx-auto px-6">


        <div className="flex flex-col overflow-hidden md:hidden">
          <ContainerScroll
            titleComponent={
              <>
                <h1 className="text-4xl font-semibold text-black dark:text-white">
                  About Me
                </h1>
              </>
            }
          >
            <Image
              src={"/gallery/Aby/_O1A2808bw.webp"}
              alt="Abhishek Das, photographer in Paris"
              height={720}
              width={1400}
              sizes="100vw"
              className="mx-auto rounded-2xl object-cover h-full object-left-top"
              draggable={false}
            />
          </ContainerScroll>
        </div>


        {/* Header */}
        <div className="text-center mb-16 hidden md:block">
          <h1 className="font-serif text-4xl md:text-6xl mb-6">About Me</h1>
        </div>

        {/* Main Content */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-24 max-w-6xl mx-auto">
          {/* Image */}
          <TiltedFrame className="hidden md:block w-full max-w-md lg:max-w-sm xl:max-w-md mx-auto mb-20 lg:mb-0 self-center">
            <Image
              src="/gallery/Aby/_O1A2808bw.webp"
              alt="Abhishek Das, photographer in Paris"
              width={3648}
              height={5472}
              sizes="448px"
              className="w-full h-auto"
              draggable={false}
            />
          </TiltedFrame>

          {/* Bio */}
          <div className="flex flex-col justify-center">
            <h2 className="font-serif text-3xl md:text-4xl mb-8">Abhishek Das</h2>
            <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
              <p>Hi, I’m Abhishek Das, a photographer from Kerala, India, now based in Paris, France. My camera has been my constant companion on a journey across cultures, landscapes, and human emotions.

                For me, photography is more than just creating images, it’s about revealing the unseen beauty in every person and every moment. I believe everyone has a story worth celebrating, and my mission is to make people fall in love with themselves through the way I see them natural and confident.

                Whether it’s a fleeting glance, an intimate smile, or a golden moment of stillness, I strive to capture memories that feel alive, not staged. Each frame I take is a bridge between where you are and how you wish to remember yourself.</p>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto">
          {/* Call to Action */}
          <div className="text-center">
            <h2 className="font-serif text-3xl md:text-4xl mb-6">Let's Work Together</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              I'm always excited to take on new projects and collaborate with creative individuals and brands.
            </p>
            <Button asChild size="lg">
              <Link href="/contact">Get in Touch</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
