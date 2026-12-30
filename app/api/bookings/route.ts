import { NextRequest, NextResponse, after } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { calendarDay, cleanBooking, validateBooking } from "@/lib/booking";
import { Booking } from "@/lib/models/Booking";
import { getPackages } from "@/lib/package-store";
import { notifyNewBooking } from "@/lib/push";
import { getClientIp, hitRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const fail = (status: number, message: string, headers?: Record<string, string>) =>
  NextResponse.json({ success: false, message }, { status, headers });

const dayAfter = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** Saves a booking enquiry from the website. The form opens WhatsApp once this has worked. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);

    const booking = cleanBooking(body);
    const packages = (await getPackages()).map((pkg) => pkg.title);
    // a day of margin on both sides: the visitor's calendar can be ahead of the server or behind
    const errors = validateBooking(booking, packages, {
      minDate: dayAfter(calendarDay(), -1),
      maxDate: dayAfter(calendarDay(3), 1),
    });
    const problem = Object.values(errors)[0];
    if (problem) return fail(400, problem);

    const token = body.turnstileToken;
    if (typeof token !== "string" || !token || token.length > 2048) {
      return fail(400, "Please complete the spam check and try again.");
    }

    const ip = getClientIp(req);
    const perVisitor = await hitRateLimit({
      action: "booking",
      client: ip,
      max: 10,
      windowMs: HOUR_MS,
    });
    if (!perVisitor.allowed) {
      return fail(429, "Too many attempts. Please try again later.", {
        "Retry-After": String(perVisitor.retryAfterSeconds),
      });
    }

    if (!(await verifyTurnstile(token, ip))) {
      return fail(403, "The spam check did not pass. Please try again.");
    }

    // counted only after the bot check, so bots cannot use up the allowance
    const everyone = await hitRateLimit({
      action: "booking-all",
      client: "all",
      max: 100,
      windowMs: DAY_MS,
    });
    if (!everyone.allowed) return fail(429, "We can't take more requests online today.");

    await connectDB();

    // the same request sent twice, for example after a lost connection, is stored once
    const already = await Booking.exists({
      ...booking,
      status: { $ne: "cancelled" },
      source: "website",
      createdAt: { $gt: new Date(Date.now() - DAY_MS) },
    });
    if (!already) {
      const saved = await Booking.create({ ...booking, status: "pending", source: "website" });
      // once the visitor has the answer, so notifications can never delay or break a booking
      after(() => notifyNewBooking(String(saved._id), booking));
    }

    return NextResponse.json({ success: true }, { status: already ? 200 : 201 });
  } catch (error) {
    console.error("Error saving booking:", error);
    return fail(500, "Something went wrong. Please try again.");
  }
}
