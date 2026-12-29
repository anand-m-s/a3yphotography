import type { Metadata } from "next";
import Link from "next/link";
import { Facts, LegalPage, Section } from "@/components/legal/legal-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cookie Policy | A3Y Photography",
  description:
    "What the A3Y Photography website stores on your device, and why it does not ask for cookie consent.",
  path: "/cookie-policy",
});

export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="This website sets no cookies for visitors, and uses no advertising or visitor statistics. That is why you see no cookie banner."
    >
      <Section title="What is used">
        <p>
          These do not need your permission, because they only do what you ask for or keep the
          website safe.
        </p>
        <Facts
          items={[
            {
              name: "theme",
              text: "Remembers the light or dark theme. Stored in your browser (local storage), only after you press the theme button, until you clear your browser data.",
            },
            {
              name: "Cloudflare Turnstile",
              text: (
                <>
                  Protects the booking and review forms from spam. It loads from Cloudflare when you
                  first click or tab into one of those forms, not before. It reads technical details
                  of your browser and connection to tell people from bots. See{" "}
                  <a href="https://www.cloudflare.com/turnstile-privacy-policy/">
                    Cloudflare&apos;s Turnstile privacy information
                  </a>
                  .
                </>
              ),
            },
            {
              name: "admin_token",
              text: "A login cookie for the photographer's own dashboard. It lasts 1 hour. Visitors never receive it.",
            },
          ]}
        />
        <p>
          The dashboard can also send push notifications to the photographer&apos;s own devices. This
          website never asks visitors to allow notifications.
        </p>
      </Section>

      <Section title="If this changes">
        <p>
          If I ever add something that needs your permission, such as visitor statistics, the website
          will ask you first and this page will be updated.
        </p>
      </Section>

      <Section title="Links to other websites">
        <p>
          Links to WhatsApp, Instagram, Facebook, Behance and Google open those services, which use
          their own cookies. Nothing from them is loaded on this website before you follow a link.
        </p>
      </Section>

      <Section title="More information">
        <p>
          The <Link href="/privacy-policy">Privacy Policy</Link> explains how personal data is used
          and which rights you have.
        </p>
      </Section>
    </LegalPage>
  );
}
