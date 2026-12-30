import { NextRequest, NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";

/** Tells the dashboard whether this browser is logged in. */
export function GET(req: NextRequest) {
  return NextResponse.json({ success: true, authenticated: getAdmin(req) !== null });
}
