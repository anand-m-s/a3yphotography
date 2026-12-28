import type { Metadata } from "next";
import Link from "next/link";
import { PageMessage } from "@/components/page-message";
import { Button } from "@/components/ui/button";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found | A3Y Photography" };

export default function NotFound() {
  return (
    <SiteLayout>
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
    </SiteLayout>
  );
}
