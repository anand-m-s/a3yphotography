import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { Package } from "@/lib/models/Package";
import { connectDB } from "@/lib/mongodb";
import { cleanPackage, validatePackage } from "@/lib/packages";
import { refreshSite } from "@/lib/site-data";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

/** Changes a package. Fields that the request leaves out stay as they are. */
export async function PUT(req: NextRequest, context: RouteContext) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return fail(404, "Package not found");

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return fail(400, "Invalid request");

    await connectDB();
    const existing = await Package.findById(id).lean();
    if (!existing) return fail(404, "Package not found");

    const pkg = cleanPackage({ ...existing, ...body });
    const problem = Object.values(validatePackage(pkg))[0];
    if (problem) return fail(400, problem);

    const updated = await Package.findByIdAndUpdate(
      id,
      { $set: pkg },
      { returnDocument: "after" }
    );
    if (!updated) return fail(404, "Package not found");

    refreshSite();
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    if (error?.code === 11000) return fail(409, "There is already a package with this title.");
    console.error("Failed to update package:", error);
    return fail(500, "Server error");
  }
}

/** Bookings keep the title of a deleted package. */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return fail(404, "Package not found");

    await connectDB();
    const deleted = await Package.findByIdAndDelete(id);
    if (!deleted) return fail(404, "Package not found");

    refreshSite();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete package:", error);
    return fail(500, "Server error");
  }
}
