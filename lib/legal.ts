// The business details used on the legal pages.

/** Change this whenever the text of a legal page changes. */
export const LAST_UPDATED = "29 December 2026";

export const BUSINESS_NAME = "A3Y Photography";
export const OWNER_NAME = "Abhishek Das";
export const CONTACT_EMAIL = "aby.7269@gmail.com";
export const CONTACT_PHONE = "+33 7 59 62 41 41";

// STILL TO COMPLETE: every empty text below. While it is empty, its line is left out of the
// pages; fill it in and the line appears. Nothing else needs to change.
export const legalDetails = {
  // ---- Legal Notice. Required by law, so please complete these first. ----
  legalForm: "", // for example "Entrepreneur individuel (EI)"
  address: "", // business address
  siret: "", // SIREN or SIRET number
  register: "", // register entry: RNE, and RCS with its city if it applies
  vat: "", // VAT number, or the exemption note if it applies
  publicationDirector: "", // name of the publication director
  hostPhone: "", // Vercel's phone number, confirmed with Vercel
  mediator: "", // name, address and website of the consumer mediator

  // ---- Privacy Policy ----
  bookingRetention: "", // how long booking requests are kept
  reviewRetention: "", // how long reviews and their photos are kept
  databaseHosting: "", // who hosts the MongoDB database, and in which country
  transferSafeguards: "", // the safeguard for each provider outside the EU, from its contract
  portfolioPermission: "", // how people in the gallery photos agreed to publication

  // ---- Booking Terms ----
  payment: "", // payment methods, any deposit, and when the balance is due
  extraCosts: "", // travel or other extra costs, or that there are none
  clientCancellation: "", // notice needed to cancel or move a session, and any fee
  ownerCancellation: "", // if the photographer must cancel, including bad weather and refunds
  withdrawal: "", // how the 14-day right of withdrawal applies, after legal review
  imageRights: "", // what clients may do with their photos, and when they may be published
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
