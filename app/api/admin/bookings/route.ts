import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { BOOKING_STATUSES, cleanBooking, validateBooking } from "@/lib/booking";
import { getAllPackages } from "@/lib/package-store";
import { Booking } from "@/lib/models/Booking";

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

/** All bookings, newest first. */
export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    await connectDB();
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: bookings });
  } catch (error) {
    console.error("Failed to load bookings:", error);
    return fail(500, "Server error");
  }
}

/** Adds a booking by hand, for example one agreed by phone. */
export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json().catch(() => null);
    const booking = cleanBooking(body);
    const packages = (await getAllPackages()).map((pkg) => pkg.title); // hidden ones too
    const problem = Object.values(validateBooking(booking, packages, { manual: true }))[0];
    if (problem) return fail(400, problem);
    if (!BOOKING_STATUSES.includes(body.status)) return fail(400, "Please choose a status.");

    await connectDB();
    const created = await Booking.create({ ...booking, status: body.status, source: "manual" });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to add booking:", error);
    return fail(500, "Server error");
  }
}
