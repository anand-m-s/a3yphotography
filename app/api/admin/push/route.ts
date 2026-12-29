import { NextRequest, NextResponse } from "next/server";
import { getAdmin, requireAdmin } from "@/lib/auth";
import { PushSubscription } from "@/lib/models/PushSubscription";
import { connectDB } from "@/lib/mongodb";
import { describeDevice, getPublicKey, readSubscription } from "@/lib/push";

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

/** The devices on which this admin gets notifications. */
export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    await connectDB();
    const devices = await PushSubscription.find({ admin: getAdmin(req) })
      .select("device createdAt") // addresses and keys stay on the server
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, data: { publicKey: getPublicKey(), devices } });
  } catch (error) {
    console.error("Failed to load push devices:", error);
    return fail(500, "Server error");
  }
}

/** Registers the browser that sends this request, for the logged-in admin. */
export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    if (!getPublicKey()) return fail(503, "Notifications are not set up on the server.");

    const subscription = readSubscription(await req.json().catch(() => null));
    if (!subscription) return fail(400, "This browser sent an unusable subscription.");

    const { id, endpoint, keys } = subscription;
    await connectDB();
    const saved = await PushSubscription.findByIdAndUpdate(
      id,
      {
        $set: {
          admin: getAdmin(req),
          device: describeDevice(req.headers.get("user-agent") ?? ""),
          endpoint,
          keys,
        },
      },
      { upsert: true, returnDocument: "after" }
    )
      .select("device createdAt")
      .lean();
    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error) {
    console.error("Failed to register push device:", error);
    return fail(500, "Server error");
  }
}
