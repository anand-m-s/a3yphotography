// app/api/admin/login/route.ts
import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { signToken } from "@/lib/auth";
import { clearRateLimit, getClientIp, hitRateLimit } from "@/lib/rate-limit";

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

// compares in constant time; hashing first makes both sides the same length
const safeEqual = (a: string, b: string) =>
  timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest()
  );

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const username = body?.username;
    const password = body?.password;

    if (typeof username !== "string" || typeof password !== "string") {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 400 });
    }

    // Simple credential check - for production use hashed DB users.
    const adminUser = process.env.ADMIN_USERNAME;
    const adminPass = process.env.ADMIN_PASSWORD;

    if (!adminUser || !adminPass) {
      return NextResponse.json({ success: false, message: "Server not configured" }, { status: 500 });
    }

    const limit = {
      action: "login",
      client: getClientIp(req),
      max: MAX_ATTEMPTS,
      windowMs: WINDOW_MS,
    };
    const { allowed, retryAfterSeconds } = await hitRateLimit(limit);

    if (!allowed) {
      return NextResponse.json(
        { success: false, message: "Too many login attempts. Please try again in a few minutes." },
        { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
      );
    }

    const userOk = safeEqual(username, adminUser);
    const passOk = safeEqual(password, adminPass);

    if (!userOk || !passOk) {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }

    await clearRateLimit(limit);

    const token = signToken({ username });

    const res = NextResponse.json({ success: true });

    // set HttpOnly cookie
    const cookieOptions = [
      `admin_token=${token}`,
      `Path=/`, // available site-wide (or Path=/author to limit)
      `HttpOnly`,
      `SameSite=Lax`,
      `Max-Age=${60 * 60}`, // seconds, align with JWT_EXPIRES_IN (1h)
      // `Secure` // set in production (HTTPS)
    ];

    // On production (https) include Secure
    if (process.env.NODE_ENV === "production") cookieOptions.push("Secure");

    res.headers.append("Set-Cookie", cookieOptions.join("; "));

    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
