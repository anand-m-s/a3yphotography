import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { RateLimit } from "@/lib/models/RateLimit";

// Counters live in MongoDB because serverless instances do not share memory.

type Limit = { action: string; client: string; max: number; windowMs: number };

const keyFor = ({ action, client, windowMs }: Limit) =>
  `${action}:${client}:${Math.floor(Date.now() / windowMs)}`;

// Vercel sets x-forwarded-for itself, so visitors cannot fake it there.
export function getClientIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/** Counts one attempt and says whether it is within the limit. */
export async function hitRateLimit(limit: Limit) {
  await connectDB();

  const windowEnd = (Math.floor(Date.now() / limit.windowMs) + 1) * limit.windowMs;
  const count = () =>
    RateLimit.findOneAndUpdate(
      { _id: keyFor(limit) },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowEnd) } },
      { upsert: true, returnDocument: "after" }
    ).lean<{ count: number }>();

  let record;
  try {
    record = await count();
  } catch (error: any) {
    // two first attempts at the same moment: the record exists now, so retry
    if (error?.code !== 11000) throw error;
    record = await count();
  }

  return {
    allowed: (record?.count ?? 1) <= limit.max,
    retryAfterSeconds: Math.max(1, Math.ceil((windowEnd - Date.now()) / 1000)),
  };
}

export async function clearRateLimit(limit: Limit) {
  await connectDB();
  await RateLimit.deleteOne({ _id: keyFor(limit) });
}
