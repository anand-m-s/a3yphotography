import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navigation />
      <main id="content" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer />
    </>
  )
}
