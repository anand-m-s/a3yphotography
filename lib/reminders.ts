import { formatDay } from "@/lib/booking";
import { Booking } from "@/lib/models/Booking";
import { connectDB } from "@/lib/mongodb";
import { notifyOnce } from "@/lib/push";

const parisCalendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The day in Paris at that moment, as YYYY-MM-DD. Follows summer and winter time. */
export function parisDay(moment: Date) {
  const parts = Object.fromEntries(
    parisCalendar.formatToParts(moment).map(({ type, value }) => [type, value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// on the calendar, not by adding 24 hours: some days have 23 or 25
export function dayAfter(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Reminds the admins of every confirmed shoot on the day after the scheduled run. Running it
 * again is safe: each booking is remembered with its day, so only a shoot that was moved to
 * another day gets a second reminder.
 */
export async function sendBookingReminders(scheduledAt: Date, now = new Date()) {
  const day = dayAfter(parisDay(scheduledAt));
  const today = parisDay(now);
  const result = { day, bookings: 0, sent: 0, already: 0, undelivered: 0 };
  if (day < today) return result; // a run that arrives far too late, after an outage

  await connectDB();
  const bookings = await Booking.find({ date: day, status: "confirmed" }).lean();
  result.bookings = bookings.length;

  // one booking that fails must not keep the others from being sent
  const outcomes = await Promise.allSettled(
    bookings.map((booking) => {
      const id = String(booking._id);
      return notifyOnce(`reminder:${id}:${day}`, {
        title: day === today ? "Photo shoot today" : "Photo shoot tomorrow",
        body: `${booking.name} · ${booking.package}\n${formatDay(day)}\n${booking.location}`,
        url: `/author/bookings?booking=${id}`,
        tag: `reminder-${id}`,
        keepSeconds: 24 * 60 * 60, // "tomorrow" would be wrong after that
      });
    })
  );

  for (const outcome of outcomes) {
    if (outcome.status === "fulfilled") result[outcome.value]++;
    else {
      result.undelivered++;
      console.error("Booking reminder failed:", outcome.reason);
    }
  }
  return result;
}
