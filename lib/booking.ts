import { cleanLines, cleanText } from "@/lib/clean-text";
import { OTHER_PACKAGE, formatPrice, type Package } from "@/lib/packages";

export const WHATSAPP_NUMBER = "33759624141"; // international format, digits only

export const NAME_MAX = 60;
export const PHONE_MAX = 25;
export const LOCATION_MAX = 120;
export const DETAILS_MAX = 500;

export type Booking = {
  package: string;
  name: string;
  phone: string;
  date: string; // YYYY-MM-DD
  location: string;
  details: string;
};

export type BookingErrors = Partial<Record<keyof Booking, string>>;

export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** A booking as the dashboard receives it. */
export type SavedBooking = Booking & {
  _id: string;
  status: BookingStatus;
  source: "website" | "manual";
  createdAt: string;
};

const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

/** Today, or a day some years ahead, on the visitor's calendar as YYYY-MM-DD. */
export function calendarDay(yearsAhead = 0) {
  const now = new Date();
  const pad = (n: number, length = 2) => String(n).padStart(length, "0");
  return `${pad(now.getFullYear() + yearsAhead, 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Reads a booking from anything a request may contain; the result still needs validation. */
export const cleanBooking = (input: any): Booking => ({
  package: cleanText(input?.package),
  name: cleanText(input?.name),
  phone: cleanText(input?.phone),
  date: cleanText(input?.date),
  location: cleanText(input?.location),
  details: cleanLines(input?.details),
});

const isRealDay = (day: string) => {
  const date = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
};

/**
 * Checks a booking, in the browser and again on the server. "packages" are the titles that
 * may be chosen, besides "Something else". "manual" is for bookings the admin adds: those
 * may be in the past and have no phone number.
 */
export function validateBooking(
  booking: Booking,
  packages: string[],
  {
    manual = false,
    minDate = calendarDay(),
    maxDate = calendarDay(3),
  }: { manual?: boolean; minDate?: string; maxDate?: string } = {}
): BookingErrors {
  const errors: BookingErrors = {};
  const phone = booking.phone.trim();
  const digits = phone.replace(/\D/g, "").length;
  const name = oneLine(booking.name);
  const location = oneLine(booking.location);

  if (!booking.package) errors.package = "Please choose a package.";
  else if (booking.package !== OTHER_PACKAGE && !packages.includes(booking.package)) {
    errors.package = "This package is no longer offered. Please reload the page and choose again.";
  }

  if (name.length < 2) errors.name = manual ? "Please enter a name." : "Please enter your name.";
  else if (name.length > NAME_MAX) errors.name = "This name is too long.";

  const phoneOk =
    /^[+\d\s().\-/]+$/.test(phone) && phone.length <= PHONE_MAX && digits >= 8 && digits <= 15;
  if (!phoneOk && !(manual && !phone)) errors.phone = "Please enter a valid phone number.";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date) || !isRealDay(booking.date)) {
    errors.date = "Please choose a date.";
  } else if (!manual && booking.date < minDate) {
    errors.date = "Please choose a date that is not in the past.";
  } else if (!manual && booking.date > maxDate) {
    errors.date = "Please choose a date within the next three years.";
  }

  if (location.length < 2) errors.location = "Please enter a location.";
  else if (location.length > LOCATION_MAX) errors.location = "This location is too long.";

  if (booking.details.trim().length > DETAILS_MAX) {
    errors.details = `Please keep this under ${DETAILS_MAX} characters.`;
  }

  return errors;
}

/** "Saturday, 19 June 2027" */
export const formatDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/** WhatsApp link with the booking filled in. The visitor still presses send. */
export function getWhatsAppUrl(booking: Booking, packages: Package[]) {
  const chosen = packages.find((pkg) => pkg.title === booking.package);
  const details = booking.details.trim();

  const message = [
    "Hi Abhishek, I'd like to book a photoshoot.",
    "",
    `*Package:* ${chosen ? `${chosen.title} (${chosen.duration}, ${formatPrice(chosen)})` : booking.package}`,
    `*Name:* ${oneLine(booking.name)}`,
    `*Phone:* ${oneLine(booking.phone)}`,
    `*Date:* ${formatDay(booking.date)}`,
    `*Location:* ${oneLine(booking.location)}`,
    ...(details ? ["", "*Details:*", details] : []),
  ].join("\n");

  // URLSearchParams also copes with an emoji that the length limit cut in half
  const text = new URLSearchParams({ text: message }).toString().replace(/\+/g, "%20");
  return `https://wa.me/${WHATSAPP_NUMBER}?${text}`;
}
