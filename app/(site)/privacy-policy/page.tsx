import type { Metadata } from "next";
import Link from "next/link";
import { Facts, LegalPage, Section } from "@/components/legal/legal-page";
import {
  BUSINESS_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  OWNER_NAME,
  legalDetails,
} from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | A3Y Photography",
  description:
    "Which personal data A3Y Photography collects through booking requests and reviews, why, who receives it, and your rights.",
  path: "/privacy-policy",
});

const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

// what happens today, shown until a period is set in lib/legal.ts
const UNTIL_DELETED =
  "Not deleted automatically: I delete them myself. You can ask me to do so at any time.";

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="What I do with your personal data when you visit this website, ask for a booking or leave a review."
    >
      <Section title="Who is responsible">
        <p>
          {OWNER_NAME}, who runs {BUSINESS_NAME} in France, decides how your data is used
          (the “data controller”). “I” and “me” on this page mean {OWNER_NAME}.
        </p>
        <p>
          For any question about your data, write to {email} or call {CONTACT_PHONE}. The
          business details are in the <Link href="/legal-notice">Legal Notice</Link>.
        </p>
      </Section>

      <Section title="When you ask for a booking">
        <p>
          The form asks for a package, your name, phone number, date and location. You can add
          details if you like. Please do not include sensitive information, such as health details,
          that I do not need.
        </p>
        <ul>
          <li>
            When you press “Continue on WhatsApp”, the request is first saved in my booking
            dashboard, together with the time and a status such as pending or confirmed.
          </li>
          <li>
            WhatsApp then opens with the same details already written in a message. They reach
            WhatsApp when it opens, even before you press send. I receive the message only if you
            send it.
          </li>
          <li>
            My own devices may show a notification with your name, package and date. The day before
            a confirmed session, a reminder also shows its location. Notifications never contain
            your phone number or personal message.
          </li>
          <li>
            If we arrange a session by phone, WhatsApp or email instead, I may add the same details
            to the dashboard myself.
          </li>
        </ul>
        <p>
          <strong className="font-medium text-foreground">Why and on what basis:</strong> to answer
          your request and prepare and carry out the session (steps before a contract, and the
          contract itself). Without the required fields I cannot handle a request through the form,
          but you can always contact me another way.
        </p>
      </Section>

      <Section title="When you leave a review">
        <p>The form asks for your name, a photo and your review.</p>
        <ul>
          <li>
            Your browser sends the photo directly to Cloudinary, where it is made smaller and stored.
            Your name and review are saved in my database.
          </li>
          <li>
            My own devices may show a notification with your name and the start of your review.
          </li>
          <li>
            I read each review sent through the form before it is published. The website does not
            check whether the writer booked a session.
          </li>
          <li>
            Once approved, your name, photo and review are public on the home page, where anyone,
            including search engines, can see them.
          </li>
          <li>
            When I delete a review, its photo is deleted from Cloudinary too, unless it is also used
            elsewhere on the website.
          </li>
        </ul>
        <p>
          <strong className="font-medium text-foreground">Why and on what basis:</strong> to show the
          experiences of clients, with your consent, which you give by sending the form. You can
          withdraw it at any time by writing to {email}, and I will take the review down. If someone
          else is in the photo, please ask them first.
        </p>
      </Section>

      <Section title="When you appear in a photograph">
        <p>
          The gallery shows photographs in which people can be recognised.{" "}
          {legalDetails.portfolioPermission} If you are in a photo and want it removed, write to{" "}
          {email}.
        </p>
      </Section>

      <Section title="When you visit the website">
        <ul>
          <li>
            <strong className="font-medium text-foreground">Running the website:</strong> the hosting
            provider processes technical data such as your IP address to deliver the pages and keep
            them secure (legitimate interest).
          </li>
          <li>
            <strong className="font-medium text-foreground">Protection against abuse:</strong> when
            you send a form, Cloudflare checks that you are not a bot, using your IP address and
            technical details of your browser. I also count attempts per IP address in my database,
            and that record is deleted automatically after about an hour at most (legitimate
            interest).
          </li>
        </ul>
        <p>
          This website uses no visitor statistics and no advertising, and no decisions about you are
          made by automated profiling. The <Link href="/cookie-policy">Cookie Policy</Link> lists
          what is stored on your device.
        </p>
      </Section>

      <Section title="Who receives data">
        <p>I use these services to run the website. Each one receives only what its task needs.</p>
        <Facts
          items={[
            {
              name: "Vercel",
              text: "Hosts the website and runs the code behind the forms, on servers in the United States.",
            },
            {
              name: "MongoDB",
              text: `The database with booking requests, reviews and the short-lived records against abuse. ${legalDetails.databaseHosting}`,
            },
            {
              name: "Cloudinary",
              text: "Stores and delivers the photos, including the photo you add to a review.",
            },
            {
              name: "Cloudflare",
              text: "Runs the spam check (Turnstile). Cloudflare also uses this technical data, under its own responsibility, to improve its bot detection.",
            },
            {
              name: "WhatsApp",
              text: "Receives the booking message, and anything you write to me there. In Europe the service is provided by WhatsApp Ireland Limited, under its own privacy policy.",
            },
            {
              name: "Notification services",
              text: "Google, Apple, Mozilla or Microsoft deliver notifications about bookings and reviews to my devices, depending on the browser I use. The content is encrypted, so they cannot read it. An undelivered notification is kept for up to 7 days.",
            },
            {
              name: "Google",
              text: "Provides my email address, so it handles any email you send me.",
            },
          ]}
        />
      </Section>

      <Section title="Data outside the European Union">
        <p>
          Your data also leaves the European Union. Some of these companies are in the United States
          or process data there. Vercel, MongoDB and
          Cloudinary state that they take part in the EU-U.S. Data Privacy Framework, which the
          European Commission recognises as adequate protection.
        </p>
        {legalDetails.transferSafeguards && <p>{legalDetails.transferSafeguards}</p>}
      </Section>

      <Section title="How long data is kept">
        <Facts
          items={[
            { name: "Booking requests", text: legalDetails.bookingRetention || UNTIL_DELETED },
            { name: "Reviews and photos", text: legalDetails.reviewRetention || UNTIL_DELETED },
            {
              name: "Records against abuse",
              text: "About an hour at most, then deleted automatically.",
            },
          ]}
        />
        <p>
          If a session takes place, I must keep invoices and accounting records for as long as the
          law requires.
        </p>
      </Section>

      <Section title="Your rights">
        <p>You can ask me at any time to:</p>
        <ul>
          <li>give you a copy of your data, or correct it;</li>
          <li>delete it, or limit how I use it;</li>
          <li>hand it over in a common digital format, where this right applies;</li>
          <li>stop a use that is based on legitimate interest;</li>
          <li>stop a use you agreed to. What happened before stays lawful.</li>
        </ul>
        <p>
          You can also leave instructions about what should happen to your data after your death.
        </p>
        <p>
          Write to {email}. It is free, and I will answer within one month. I may need to check that
          the request really comes from you.
        </p>
        <p>
          If you are not satisfied, you can complain to the French data protection authority:{" "}
          <a href="https://www.cnil.fr/fr/adresser-une-plainte">CNIL</a>, 3 Place de Fontenoy, 75007
          Paris, France.
        </p>
      </Section>
    </LegalPage>
  );
}
