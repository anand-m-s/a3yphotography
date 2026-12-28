import { Metadata } from "next";
import ContactPage from "./ContactPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact | A3Y Photography",
  description:
    "Get in touch with Abhishek Das of A3Y Photography on WhatsApp or by email to plan your photo session in Paris or beyond.",
  path: "/contact",
});

export default function Page() {
  return <ContactPage />
}