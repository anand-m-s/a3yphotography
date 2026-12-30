import { NextResponse } from "next/server";
import { getPackages } from "@/lib/package-store";

// always the current list, never one stored during the build
export const dynamic = "force-dynamic";

/** The packages shown on the website, in display order. */
export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await getPackages() });
  } catch (error) {
    console.error("Failed to load packages:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
