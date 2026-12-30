import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { BOOKING_STATUSES, cleanBooking, validateBooking } from "@/lib/booking";
import { getAllPackages } from "@/lib/package-store";
import { Booking } from "@/lib/models/Booking";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

/** Changes the status, and also the details when the request contains them. */
export async function PATCH(req: NextRequest, context: RouteContext) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return fail(404, "Booking not found");

    const { status, ...details } = (await req.json().catch(() => null)) ?? {};
    if (!BOOKING_STATUSES.includes(status)) return fail(400, "Please choose a status.");

    await connectDB();
    let changes = {};
    if (Object.keys(details).length > 0) {
      const booking = cleanBooking(details);
      // a booking may keep its package after that was renamed or deleted
      const existing = await Booking.findById(id).select("package").lean();
      if (!existing) return fail(404, "Booking not found");
      const packages = [existing.package, ...(await getAllPackages()).map((pkg) => pkg.title)];
      const problem = Object.values(validateBooking(booking, packages, { manual: true }))[0];
      if (problem) return fail(400, problem);
      changes = booking;
    }

    const updated = await Booking.findByIdAndUpdate(
      id,
      { $set: { ...changes, status } },
      { returnDocument: "after" }
    );
    if (!updated) return fail(404, "Booking not found");

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Failed to update booking:", error);
    return fail(500, "Server error");
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return fail(404, "Booking not found");

    await connectDB();
    const deleted = await Booking.findByIdAndDelete(id);
    if (!deleted) return fail(404, "Booking not found");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete booking:", error);
    return fail(500, "Server error");
  }
}
