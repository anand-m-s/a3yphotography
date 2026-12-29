import Link from "next/link";
import { PageMessage } from "@/components/page-message";
import { Button } from "@/components/ui/button";

/** Inside the website, where the menu and footer are already there. */
export default function NotFound() {
  return (
    <PageMessage
      title="Page not found"
      text="This page does not exist or has moved. The photos are still here."
    >
      <Button asChild size="lg">
        <Link href="/gallery">Explore Gallery</Link>
      </Button>
      <Button asChild variant="outline" size="lg">
        <Link href="/">Back to Home</Link>
      </Button>
    </PageMessage>
  );
}
