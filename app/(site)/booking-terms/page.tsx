import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, LegalPage, Section } from "@/components/legal/legal-page";
import {
  BOOKING_TERMS_READY,
  BUSINESS_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  OWNER_NAME,
  legalDetails,
} from "@/lib/legal";
import { getPackages } from "@/lib/package-store";
import { formatPrice } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";

// rebuilt at most once an hour, and after changes in the dashboard
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Booking Terms | A3Y Photography",
  description:
    "How booking a photo session with A3Y Photography works: requests, confirmation, prices, changes and cancellations.",
  path: "/booking-terms",
});

const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

export default async function BookingTermsPage() {
  if (!BOOKING_TERMS_READY) notFound();
  const packages = await getPackages();

  return (
    <LegalPage
      title="Booking Terms"
      intro="How a booking works, from your first request to the photos."
    >
      <Section title="Who you are booking with">
        <p>
          {BUSINESS_NAME} is run by {OWNER_NAME} in Paris. “I” and “me” on this page mean{" "}
          {OWNER_NAME}. The business details are in the{" "}
          <Link href="/legal-notice">Legal Notice</Link>.
        </p>
      </Section>

      <Section title="Your request">
        <p>
          The <Link href="/services#booking">booking form</Link> saves your request and opens
          WhatsApp with your details filled in. Press send there so that I receive your message.
        </p>
        <p>
          <strong className="font-medium text-foreground">
            A request is not yet a booking.
          </strong>{" "}
          It does not reserve the date, costs nothing and commits neither of us. The website takes no
          payments.
        </p>
      </Section>

      <Section title="Confirmation">
        <p>
          The session is booked once I have confirmed it to you personally and we agree on the
          package, date, time, place and price. The website sends no automatic confirmation: if you
          have not heard from me, the session is not booked yet.
        </p>
      </Section>

      <Section title="Packages and prices">
        <Facts
          items={packages.map((pkg) => ({
            name: pkg.title,
            text: `${formatPrice(pkg)} · ${pkg.duration} · ${pkg.features.join(", ")}`,
          }))}
        />
        <p>
          If you choose “Something else”, we agree on the content and price before I confirm. The
          price that counts is the one we agreed on when I confirmed your session.
        </p>
        <ul>
          <li>
            VAT: {legalDetails.vat}
          </li>
          <li>
            Extra costs: {legalDetails.extraCosts}
          </li>
          <li>
            Payment: {legalDetails.payment}
          </li>
        </ul>
      </Section>

      <Section title="If you need to change or cancel">
        <p>
          Tell me as soon as you can, on WhatsApp or by phone at {CONTACT_PHONE}, or at {email}. You
          can drop a request that I have not confirmed at any time, without giving a reason.
        </p>
        <p>
          For confirmed sessions: {legalDetails.clientCancellation}
        </p>
      </Section>

      <Section title="If I need to cancel">
        <p>
          {legalDetails.ownerCancellation}
        </p>
      </Section>

      <Section title="Right of withdrawal">
        <p>
          Consumers who agree to a service at a distance, for example by message or phone, often have
          14 days to withdraw. The law makes exceptions, for example for some services on a fixed
          date, or services fully carried out within those 14 days at the consumer&apos;s express
          request.
        </p>
        <p>
          For photo sessions: {legalDetails.withdrawal}
        </p>
      </Section>

      <Section title="Your photos">
        <p>
          The number of edited photos and the delivery time are part of the package you choose.
        </p>
        <p>
          Use and publication: {legalDetails.imageRights}
        </p>
      </Section>

      <Section title="Questions and complaints">
        <p>
          Please write to {email} first, so that we can look for a solution. If we do not find one,
          consumers can use this mediator free of charge: {legalDetails.mediator}
        </p>
        <p>These terms do not limit the rights you have as a consumer under the law.</p>
      </Section>

      <Section title="Your data">
        <p>
          The <Link href="/privacy-policy">Privacy Policy</Link> explains how I use your details.
        </p>
      </Section>
    </LegalPage>
  );
}
