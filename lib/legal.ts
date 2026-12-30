// The business details used on the legal pages.

/** Change this whenever the text of a legal page changes. */
export const LAST_UPDATED = "30 December 2026";

export const BUSINESS_NAME = "A3Y Photography";
export const OWNER_NAME = "Abhishek Das";
export const CONTACT_EMAIL = "aby.7269@gmail.com";
export const CONTACT_PHONE = "+33 7 59 62 41 41";

// STILL TO COMPLETE: every empty text below. While it is empty, its line is left out of the
// pages; fill it in and the line appears. Nothing else needs to change.
export const legalDetails = {
  // ---- Legal Notice. Required by law. ----
  legalForm: "Micro-entrepreneur",
  address: "2 Rue Ambroise Bully, 77100 Meaux, France",
  siren: "911 187 409",
  register: "", // TO CONFIRM: "RCS Meaux", or only "RNE" (see the registration document)
  vat: "TVA non applicable, franchise en base (no VAT is charged)",
  publicationDirector: OWNER_NAME,
  hostPhone: "", // Vercel publishes none, so the page shows its email address
  mediator: "", // name, address and website of the consumer mediator

  // ---- Privacy Policy ----
  // nothing deletes these automatically: the photographer has to do it in the dashboard
  bookingRetention: "1 year after our last contact, then I delete them.",
  reviewRetention: "Until you ask me to remove them.",
  databaseHosting:
    "It runs on MongoDB Atlas, a service of MongoDB, Inc., on Amazon Web Services servers in Mumbai, India.",
  transferSafeguards:
    "The database is in India. The European Commission has not recognised India as offering adequate protection, so the transfer relies on the EU Standard Contractual Clauses, which are part of MongoDB's data processing agreement. Cloudflare and Cloudinary also state that they use these clauses. Write to me if you would like more information about them.",
  portfolioPermission: "They agreed to the publication by message.",

  // ---- Booking Terms ----
  payment: "By card. I do not ask for a deposit.",
  extraCosts: "None, also not for travel.",
  clientCancellation:
    "You can cancel or move the session free of charge. There is no minimum notice.",
  ownerCancellation:
    "If I have to cancel, or the weather is too bad, I offer you a new date or a refund of what you have paid.",
  // says nothing about whether an exception applies: that needs legal review
  withdrawal:
    "You can cancel free of charge at any time before the session, whether or not such an exception applies.",
  imageRights:
    "You may use your photos privately and for your business. I ask you before I publish photos of you.",
};

/** The Booking Terms, and the links to them, stay hidden until all of this is known. */
export const BOOKING_TERMS_READY = [
  legalDetails.vat,
  legalDetails.mediator,
  legalDetails.payment,
  legalDetails.extraCosts,
  legalDetails.clientCancellation,
  legalDetails.ownerCancellation,
  legalDetails.withdrawal,
  legalDetails.imageRights,
].every(Boolean);
