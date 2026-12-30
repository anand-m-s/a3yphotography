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
import { pageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Legal Notice (Mentions légales) | A3Y Photography",
  description: "Who publishes and who hosts the website of A3Y Photography, a photographer in Paris.",
  path: "/legal-notice",
});

const VERCEL_ADDRESS = "Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723";

const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
const hostEmail = <a href="mailto:privacy@vercel.com">privacy@vercel.com</a>;
// the law wants these words next to the name of a sole trader
const publisher = `${OWNER_NAME}, entrepreneur individuel (EI)`;
const phone = <a href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`}>{CONTACT_PHONE}</a>;
const site = SITE_URL.replace("https://", "");

export default function LegalNoticePage() {
  return (
    <LegalPage
      title="Legal Notice"
      intro="Mentions légales. The French text comes first; an English version follows."
    >
      <div lang="fr" className="space-y-12">
        <Section title="Éditeur du site">
          <p>Le site {site} est édité par :</p>
          <Facts
            items={[
              { name: "Nom", text: publisher },
              { name: "Nom commercial", text: BUSINESS_NAME },
              { name: "Forme juridique", text: legalDetails.legalForm },
              { name: "Adresse", text: legalDetails.address },
              { name: "SIREN", text: legalDetails.siren },
              { name: "Immatriculation", text: legalDetails.register },
              { name: "TVA", text: legalDetails.vat },
              { name: "E-mail", text: email },
              { name: "Téléphone", text: phone },
              { name: "Directeur de la publication", text: legalDetails.publicationDirector },
            ]}
          />
        </Section>

        <Section title="Hébergeur">
          <Facts
            items={[
              { name: "Société", text: `${VERCEL_ADDRESS}, États-Unis` },
              { name: "Téléphone", text: legalDetails.hostPhone },
              { name: "E-mail", text: hostEmail },
              { name: "Site", text: <a href="https://vercel.com">vercel.com</a> },
            ]}
          />
        </Section>

        <Section title="Propriété intellectuelle">
          <p>
            Sauf indication contraire, les photographies et les textes de ce site sont l&apos;œuvre
            de {OWNER_NAME}. Ils ne peuvent pas être reproduits ou réutilisés sans son accord, sauf
            dans les cas permis par la loi.
          </p>
        </Section>

        {legalDetails.mediator && (
          <Section title="Médiation de la consommation">
            <p>
              En cas de litige, écrivez d&apos;abord à {email}. Si aucune solution n&apos;est
              trouvée, un client consommateur peut saisir gratuitement le médiateur :{" "}
              {legalDetails.mediator}
            </p>
          </Section>
        )}
      </div>

      <hr className="border-border" />

      <Section title="Website publisher">
        <p>The website {site} is published by:</p>
        <Facts
          items={[
            { name: "Name", text: publisher },
            { name: "Trading name", text: BUSINESS_NAME },
            { name: "Legal form", text: legalDetails.legalForm },
            { name: "Address", text: legalDetails.address },
            { name: "SIREN", text: legalDetails.siren },
            { name: "Registration", text: legalDetails.register },
            { name: "VAT", text: legalDetails.vat },
            { name: "Email", text: email },
            { name: "Phone", text: phone },
            { name: "Publication director", text: legalDetails.publicationDirector },
          ]}
        />
      </Section>

      <Section title="Hosting provider">
        <Facts
          items={[
            { name: "Company", text: `${VERCEL_ADDRESS}, United States` },
            { name: "Phone", text: legalDetails.hostPhone },
            { name: "Email", text: hostEmail },
            { name: "Website", text: <a href="https://vercel.com">vercel.com</a> },
          ]}
        />
      </Section>

      <Section title="Intellectual property">
        <p>
          Unless stated otherwise, the photographs and texts on this website are the work of{" "}
          {OWNER_NAME}. They may not be copied or reused without permission, except where the law
          allows it.
        </p>
      </Section>

      {legalDetails.mediator && (
        <Section title="Consumer mediation">
          <p>
            If there is a dispute, please write to {email} first. If we cannot solve it together, a
            consumer can use this mediator free of charge: {legalDetails.mediator}
          </p>
        </Section>
      )}

      <Section title="Personal data">
        <p>
          The <Link href="/privacy-policy">Privacy Policy</Link> explains how personal data is used,
          and the <Link href="/cookie-policy">Cookie Policy</Link> what is stored on your device.
        </p>
      </Section>
    </LegalPage>
  );
}
