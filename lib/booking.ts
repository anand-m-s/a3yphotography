import { packages } from "@/lib/packages";

export const WHATSAPP_NUMBER = "33759624141"; // international format, digits only

export const OTHER_PACKAGE = "Something else";
export const NAME_MAX = 60;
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

const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

/** Today, or a day some years ahead, on the visitor's calendar as YYYY-MM-DD. */
export function calendarDay(yearsAhead = 0) {
  const now = new Date();
  const pad = (n: number, length = 2) => String(n).padStart(length, "0");
  return `${pad(now.getFullYear() + yearsAhead, 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function validateBooking(booking: Booking): BookingErrors {
  const errors: BookingErrors = {};
  const digits = booking.phone.replace(/\D/g, "").length;

  if (!booking.package) errors.package = "Please choose a package.";
  if (oneLine(booking.name).length < 2) errors.name = "Please enter your name.";
  if (!/^[+\d\s().\-/]+$/.test(booking.phone.trim()) || digits < 8 || digits > 15) {
    errors.phone = "Please enter a valid phone number.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) {
    errors.date = "Please choose a date.";
  } else if (booking.date < calendarDay()) {
    errors.date = "Please choose a date that is not in the past.";
  } else if (booking.date > calendarDay(3)) {
    errors.date = "Please choose a date within the next three years.";
  }
  if (oneLine(booking.location).length < 2) errors.location = "Please enter a location.";

  return errors;
}

/** WhatsApp link with the booking filled in. The visitor still presses send. */
export function getWhatsAppUrl(booking: Booking) {
  const chosen = packages.find((pkg) => pkg.title === booking.package);
  const date = new Date(`${booking.date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const details = booking.details.trim();

  const message = [
    "Hi Abhishek, I'd like to book a photoshoot.",
    "",
    `*Package:* ${chosen ? `${chosen.title} (${chosen.duration}, ${chosen.price})` : booking.package}`,
    `*Name:* ${oneLine(booking.name)}`,
    `*Phone:* ${oneLine(booking.phone)}`,
    `*Date:* ${date}`,
    `*Location:* ${oneLine(booking.location)}`,
    ...(details ? ["", "*Details:*", details] : []),
  ].join("\n");

  // URLSearchParams also copes with an emoji that the length limit cut in half
  const text = new URLSearchParams({ text: message }).toString().replace(/\+/g, "%20");
  return `https://wa.me/${WHATSAPP_NUMBER}?${text}`;
}
