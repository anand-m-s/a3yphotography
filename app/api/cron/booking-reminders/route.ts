import { NextRequest, NextResponse } from "next/server";
import { sendBookingReminders } from "@/lib/reminders";

export const maxDuration = 60; // seconds

/**
 * Vercel runs this every day at 18:00 in Paris, see vercel.json. There it has no public
 * address: only the scheduler can start it. Running it more than once is harmless.
 */
export async function POST(req: NextRequest) {
  // the planned time: after an outage at Vercel, a run can start much later
  const planned = new Date(req.headers.get("ce-vssscheduledat") ?? "");
  const scheduledAt = Number.isNaN(planned.getTime()) ? new Date() : planned;

  try {
    const result = await sendBookingReminders(scheduledAt);
    console.log("Booking reminders:", JSON.stringify(result)); // numbers only, no personal data
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Booking reminders failed:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
