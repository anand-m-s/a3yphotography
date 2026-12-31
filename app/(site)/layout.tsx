import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a> */}
      <Navigation />
      <main id="content" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer />
    </>
  )
}
