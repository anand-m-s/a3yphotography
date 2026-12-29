import { NextRequest, NextResponse } from "next/server";
import { getAdmin, requireAdmin } from "@/lib/auth";
import { PushSubscription } from "@/lib/models/PushSubscription";
import { connectDB } from "@/lib/mongodb";
import { sendPush } from "@/lib/push";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

/** Sends a test notification to one of the admin's own devices. */
export async function POST(req: NextRequest, context: RouteContext) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    await connectDB();
    const target = await PushSubscription.findOne({ _id: id, admin: getAdmin(req) }).lean();
    if (!target) return fail(404, "Device not found");

    const sent = await sendPush(target, {
      title: "Notifications work",
      body: "New booking enquiries will appear like this.",
      url: "/author",
      tag: "test",
    });
    return sent
      ? NextResponse.json({ success: true })
      : fail(502, "The notification could not be sent. Turn notifications off and on again.");
  } catch (error) {
    console.error("Failed to send test notification:", error);
    return fail(500, "Server error");
  }
}

/** Stops notifications on one of the admin's own devices. */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    await connectDB();
    await PushSubscription.deleteOne({ _id: id, admin: getAdmin(req) });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to remove push device:", error);
    return fail(500, "Server error");
  }
}
