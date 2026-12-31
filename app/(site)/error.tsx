"use client";

import { useEffect } from "react";
import { PageMessage } from "@/components/page-message";
import { Button } from "@/components/ui/button";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageMessage
      title="Something went wrong"
      text="This page could not be shown. Please try again in a moment."
    >
      <Button size="lg" onClick={() => retry()}>
        Try again
      </Button>
      <Button asChild variant="outline" size="lg">
        {/* a full reload, so nothing is left of the error */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/">Back to Home</a>
      </Button>
    </PageMessage>
  );
}
