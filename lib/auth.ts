// lib/auth.ts
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { NextResponse, type NextRequest } from "next/server";

const rawSecret = process.env.JWT_SECRET;
const rawExpiresIn = process.env.JWT_EXPIRES_IN || "1h";

if (!rawSecret) {
  throw new Error("Missing JWT_SECRET in env");
}

const JWT_SECRET: Secret = rawSecret;

// 👇 FIX — force correct type that accepts "1h", "7d", "30m", numbers, etc.
const JWT_EXPIRES_IN = rawExpiresIn as SignOptions["expiresIn"];

export function signToken(payload: Record<string, unknown>) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] }) as Record<string, unknown>;
  } catch {
    return null;
  }
}

type TestimonialTicket = { id: string; name: string; quote: string };

/** Short-lived proof that a visitor passed the spam check with this exact review. */
export function signTestimonialTicket(review: TestimonialTicket) {
  return jwt.sign(review, JWT_SECRET, { audience: "testimonial", expiresIn: "15m" });
}

export function verifyTestimonialTicket(ticket: unknown): TestimonialTicket | null {
  if (typeof ticket !== "string") return null;
  try {
    return jwt.verify(ticket, JWT_SECRET, {
      algorithms: ["HS256"],
      audience: "testimonial",
    }) as TestimonialTicket;
  } catch {
    return null;
  }
}

/** Accounts that may use the dashboard and get its notifications. Currently one. */
export const getAdmins = () => (process.env.ADMIN_USERNAME ? [process.env.ADMIN_USERNAME] : []);

/** The admin a valid, unexpired token belongs to, otherwise null. */
function getTokenAdmin(token: string | undefined) {
  const username = token && verifyToken(token)?.username;
  return typeof username === "string" && getAdmins().includes(username) ? username : null;
}

export const isAdminToken = (token: string | undefined) => getTokenAdmin(token) !== null;

/** The logged-in admin. Use after requireAdmin(). */
export const getAdmin = (req: NextRequest) => getTokenAdmin(req.cookies.get("admin_token")?.value);

/**
 * Guard for admin API routes. Returns a 401 response to send back, or null when allowed:
 *   const denied = requireAdmin(req);
 *   if (denied) return denied;
 */
export function requireAdmin(req: NextRequest) {
  if (isAdminToken(req.cookies.get("admin_token")?.value)) return null;
  return NextResponse.json(
    { success: false, message: "Unauthorized" },
    { status: 401 }
  );
}
